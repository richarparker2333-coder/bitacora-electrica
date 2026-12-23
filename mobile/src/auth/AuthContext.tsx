import type { Session, User } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { mapAuthError, normalizeEmail, normalizeUsername, type AuthFailure } from '../lib/authRules';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type AuthResult = { ok: true; needsVerification?: boolean } | ({ ok: false } & AuthFailure);
export type OtpType = 'signup' | 'recovery';
export type UsernameStatus = 'free' | 'taken' | 'unknown';

export interface Profile {
  username: string;
  full_name: string | null;
}

export interface AuthState {
  enabled: boolean; // false cuando Supabase no está configurado (modo local)
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  recovering: boolean; // true mientras se está cambiando la contraseña tras un código de recuperación
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (p: { email: string; password: string; username: string; fullName: string }) => Promise<AuthResult>;
  verifyCode: (email: string, code: string, type: OtpType) => Promise<AuthResult>;
  resendCode: (email: string, type: OtpType) => Promise<AuthResult>;
  requestReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  cancelRecovery: () => Promise<void>;
  signOut: () => Promise<void>;
  checkUsername: (username: string) => Promise<UsernameStatus>;
}

const unavailable: AuthResult = { ok: false, code: 'unavailable', message: 'La cuenta no está disponible sin conexión con el servidor.' };

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return v;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recovering, setRecovering] = useState(false);

  // Sesión guardada en el teléfono + cambios de sesión
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let alive = true;
    client.auth
      .getSession()
      .then(({ data }) => {
        if (alive) setSession(data.session);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    const { data: sub } = client.auth.onAuthStateChange((_event, s) => {
      // Solo se actualiza el estado: no se llama a Supabase desde este callback
      setSession(s);
      if (!s) setRecovering(false);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Perfil (nombre de usuario) del usuario con sesión
  const uid = session?.user.id ?? null;
  useEffect(() => {
    const client = supabase;
    if (!client || !uid) {
      setProfile(null);
      return;
    }
    let alive = true;
    client
      .from('profiles')
      .select('username, full_name')
      .eq('id', uid)
      .maybeSingle()
      .then(({ data }) => {
        if (alive) setProfile((data as Profile | null) ?? null);
      });
    return () => {
      alive = false;
    };
  }, [uid]);

  const signIn = useCallback<AuthState['signIn']>(async (email, password) => {
    if (!supabase) return unavailable;
    const { error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password });
    return error ? { ok: false, ...mapAuthError(error) } : { ok: true };
  }, []);

  const signUp = useCallback<AuthState['signUp']>(async ({ email, password, username, fullName }) => {
    if (!supabase) return unavailable;
    const { data, error } = await supabase.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: { data: { username: normalizeUsername(username), full_name: fullName.trim() } },
    });
    if (error) return { ok: false, ...mapAuthError(error) };
    // Con confirmación de correo activa, un correo ya registrado vuelve sin identidades
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { ok: false, ...mapAuthError({ code: 'user_already_exists' }) };
    }
    return data.session ? { ok: true } : { ok: true, needsVerification: true };
  }, []);

  const verifyCode = useCallback<AuthState['verifyCode']>(async (email, code, type) => {
    if (!supabase) return unavailable;
    const { error } = await supabase.auth.verifyOtp({ email: normalizeEmail(email), token: code.trim(), type });
    if (error) return { ok: false, ...mapAuthError(error) };
    if (type === 'recovery') setRecovering(true); // obliga a elegir una contraseña nueva
    return { ok: true };
  }, []);

  const resendCode = useCallback<AuthState['resendCode']>(async (email, type) => {
    if (!supabase) return unavailable;
    if (type === 'recovery') {
      const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email));
      return error ? { ok: false, ...mapAuthError(error) } : { ok: true };
    }
    const { error } = await supabase.auth.resend({ type: 'signup', email: normalizeEmail(email) });
    return error ? { ok: false, ...mapAuthError(error) } : { ok: true };
  }, []);

  const requestReset = useCallback<AuthState['requestReset']>(async (email) => {
    if (!supabase) return unavailable;
    const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email));
    // No se revela si el correo existe: solo se informan los errores de red o de límite
    if (error) {
      const m = mapAuthError(error);
      if (m.code === 'network' || m.code === 'rate_limit') return { ok: false, ...m };
    }
    return { ok: true };
  }, []);

  const updatePassword = useCallback<AuthState['updatePassword']>(async (password) => {
    if (!supabase) return unavailable;
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, ...mapAuthError(error) };
    setRecovering(false);
    return { ok: true };
  }, []);

  const cancelRecovery = useCallback(async () => {
    setRecovering(false);
    await supabase?.auth.signOut();
  }, []);

  const signOut = useCallback(async () => {
    setRecovering(false);
    await supabase?.auth.signOut();
  }, []);

  // Solo ayuda al usuario: el servidor igualmente evita nombres repetidos al crear la cuenta
  const checkUsername = useCallback<AuthState['checkUsername']>(async (username) => {
    if (!supabase) return 'unknown';
    try {
      const { data, error } = await supabase.from('profiles').select('id').eq('username', normalizeUsername(username)).limit(1);
      if (error) return 'unknown';
      return data && data.length > 0 ? 'taken' : 'free';
    } catch {
      return 'unknown';
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      enabled: isSupabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      profile,
      recovering,
      signIn,
      signUp,
      verifyCode,
      resendCode,
      requestReset,
      updatePassword,
      cancelRecovery,
      signOut,
      checkUsername,
    }),
    [loading, session, profile, recovering, signIn, signUp, verifyCode, resendCode, requestReset, updatePassword, cancelRecovery, signOut, checkUsername],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
