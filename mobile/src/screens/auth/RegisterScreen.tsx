import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import {
  normalizeUsername,
  passwordChecks,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePasswordMatch,
  validateUsername,
} from '../../lib/authRules';
import type { ThemePalette } from '../../theme/colors';
import { AuthLayout, type InputInstance, Banner, Field, LinkButton, PrimaryButton } from './components';

interface Props {
  theme: ThemePalette;
  onLogin: () => void;
  onVerify: (email: string) => void;
}

type Errs = Partial<Record<'name' | 'username' | 'email' | 'password' | 'confirm', string | null>>;

export function RegisterScreen({ theme, onLogin, onVerify }: Props) {
  const { signUp, checkUsername } = useAuth();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errs>({});
  const [userHint, setUserHint] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const userRef = useRef<InputInstance | null>(null);
  const emailRef = useRef<InputInstance | null>(null);
  const pwRef = useRef<InputInstance | null>(null);
  const cfRef = useRef<InputInstance | null>(null);

  const set = (k: keyof Errs, v: string | null) => setErrors((x) => ({ ...x, [k]: v }));
  const checks = passwordChecks(password);
  const avoid = [email.split('@')[0] ?? '', normalizeUsername(username)];

  const checkUser = async () => {
    const bad = validateUsername(username);
    set('username', bad);
    setUserHint(null);
    if (bad || !username) return;
    const s = await checkUsername(username);
    if (s === 'taken') set('username', 'Ese usuario ya está en uso. Prueba con otro.');
    else if (s === 'free') setUserHint('Disponible ✓');
  };

  const submit = async () => {
    if (busy) return;
    const e: Errs = {
      name: validateFullName(name),
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password, avoid),
      confirm: validatePasswordMatch(password, confirm),
    };
    setErrors(e);
    setFormError(null);
    if (Object.values(e).some(Boolean)) return;
    setBusy(true);
    if ((await checkUsername(username)) === 'taken') {
      setBusy(false);
      set('username', 'Ese usuario ya está en uso. Prueba con otro.');
      return;
    }
    const r = await signUp({ email, password, username, fullName: name });
    setBusy(false);
    if (!r.ok) {
      setFormError(r.message);
      return;
    }
    if (r.needsVerification) onVerify(email);
    // si no necesita verificación, la sesión ya está abierta y la app cambia sola
  };

  const row = (ok: boolean, text: string) => (
    <Text style={{ color: ok ? theme.gnd : theme.muted, fontSize: 12, lineHeight: 18 }}>
      {ok ? '✓' : '○'} {text}
    </Text>
  );

  return (
    <AuthLayout
      theme={theme}
      title="Crear cuenta"
      subtitle="Te enviaremos un código a tu correo para confirmarlo."
      footer={
        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: theme.muted, fontSize: 14 }}>¿Ya tienes cuenta?</Text>
          <LinkButton theme={theme} label="Iniciar sesión" onPress={onLogin} />
        </View>
      }
    >
      {formError ? <Banner theme={theme} kind="error" text={formError} /> : null}
      <Field
        theme={theme}
        label="NOMBRE (OPCIONAL)"
        value={name}
        onChangeText={(v) => {
          setName(v);
          if (errors.name) set('name', null);
        }}
        onBlur={() => set('name', validateFullName(name))}
        error={errors.name}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => userRef.current?.focus()}
        maxLength={60}
      />
      <Field
        theme={theme}
        label="USUARIO"
        value={username}
        onChangeText={(v) => {
          setUsername(v);
          setUserHint(null);
          if (errors.username) set('username', null);
        }}
        onBlur={checkUser}
        error={errors.username}
        hint={userHint ?? '3 a 20 caracteres: letras, números y _'}
        autoCapitalize="none"
        autoComplete="username-new"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        inputRef={userRef}
        maxLength={20}
      />
      <Field
        theme={theme}
        label="CORREO"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (errors.email) set('email', null);
        }}
        onBlur={() => email && set('email', validateEmail(email))}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => pwRef.current?.focus()}
        inputRef={emailRef}
        placeholder="nombre@correo.com"
      />
      <Field
        theme={theme}
        label="CONTRASEÑA"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (errors.password) set('password', null);
        }}
        error={errors.password}
        secure
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => cfRef.current?.focus()}
        inputRef={pwRef}
      />
      <View style={{ marginTop: -6, marginBottom: 12 }}>
        {row(checks.length, 'Al menos 8 caracteres')}
        {row(checks.letter, 'Una letra')}
        {row(checks.number, 'Un número')}
      </View>
      <Field
        theme={theme}
        label="REPITE LA CONTRASEÑA"
        value={confirm}
        onChangeText={(v) => {
          setConfirm(v);
          if (errors.confirm) set('confirm', null);
        }}
        onBlur={() => confirm && set('confirm', validatePasswordMatch(password, confirm))}
        error={errors.confirm}
        secure
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        inputRef={cfRef}
      />
      <PrimaryButton theme={theme} label="Crear cuenta" onPress={submit} loading={busy} />
    </AuthLayout>
  );
}
