import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { validateEmail } from '../../lib/authRules';
import type { ThemePalette } from '../../theme/colors';
import { AuthLayout, type InputInstance, Banner, Field, LinkButton, PrimaryButton, useCooldown } from './components';

interface Props {
  theme: ThemePalette;
  onRegister: () => void;
  onForgot: () => void;
  onNeedVerify: (email: string) => void;
}

const MAX_FAILS = 5;
const LOCK_SECONDS = 30;

export function LoginScreen({ theme, onRegister, onForgot, onNeedVerify }: Props) {
  const { signIn, resendCode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fails, setFails] = useState(0);
  const [lock, startLock] = useCooldown();
  const pwRef = useRef<InputInstance | null>(null);

  const submit = async () => {
    if (busy || lock > 0) return;
    const e = { email: validateEmail(email), password: password ? null : 'Escribe tu contraseña.' };
    setErrors(e);
    setFormError(null);
    if (e.email || e.password) return;
    setBusy(true);
    const r = await signIn(email, password);
    if (r.ok) return; // al entrar, la app cambia de pantalla sola
    setBusy(false);
    if (r.code === 'email_not_confirmed') {
      await resendCode(email, 'signup'); // si falla por límite, igual se puede escribir un código anterior
      onNeedVerify(email);
      return;
    }
    if (r.code === 'invalid_credentials') {
      const n = fails + 1;
      setFails(n);
      if (n >= MAX_FAILS) {
        setFails(0);
        startLock(LOCK_SECONDS);
        setFormError(`Demasiados intentos. Espera ${LOCK_SECONDS} segundos o recupera tu contraseña.`);
        return;
      }
    }
    setFormError(r.message);
  };

  return (
    <AuthLayout
      theme={theme}
      title="Iniciar sesión"
      subtitle="Entra con tu cuenta para usar la bitácora."
      footer={
        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: theme.muted, fontSize: 14 }}>¿Todavía no tienes cuenta?</Text>
          <LinkButton theme={theme} label="Crear una cuenta" onPress={onRegister} />
        </View>
      }
    >
      {formError ? <Banner theme={theme} kind="error" text={formError} /> : null}
      <Field
        theme={theme}
        label="CORREO"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (errors.email) setErrors((x) => ({ ...x, email: null }));
        }}
        onBlur={() => email && setErrors((x) => ({ ...x, email: validateEmail(email) }))}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => pwRef.current?.focus()}
        placeholder="nombre@correo.com"
      />
      <Field
        theme={theme}
        label="CONTRASEÑA"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (errors.password) setErrors((x) => ({ ...x, password: null }));
        }}
        error={errors.password}
        secure
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        inputRef={pwRef}
      />
      <View style={{ alignItems: 'flex-end', marginTop: -6 }}>
        <LinkButton theme={theme} label="¿Olvidaste tu contraseña?" onPress={onForgot} />
      </View>
      <PrimaryButton theme={theme} label={lock > 0 ? `Espera ${lock} s` : 'Entrar'} onPress={submit} loading={busy} disabled={lock > 0} />
    </AuthLayout>
  );
}
