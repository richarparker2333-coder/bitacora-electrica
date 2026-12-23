import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { passwordChecks, validatePassword, validatePasswordMatch } from '../../lib/authRules';
import type { ThemePalette } from '../../theme/colors';
import { AuthLayout, type InputInstance, Banner, Field, LinkButton, PrimaryButton } from './components';

// Se muestra tras escribir el código de recuperación: elegir la contraseña nueva
export function ResetScreen({ theme }: { theme: ThemePalette }) {
  const { updatePassword, cancelRecovery, user } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const cfRef = useRef<InputInstance | null>(null);
  const checks = passwordChecks(password);

  const submit = async () => {
    if (busy) return;
    const e = {
      password: validatePassword(password, [(user?.email ?? '').split('@')[0] ?? '']),
      confirm: validatePasswordMatch(password, confirm),
    };
    setErrors(e);
    setFormError(null);
    if (e.password || e.confirm) return;
    setBusy(true);
    const r = await updatePassword(password);
    setBusy(false);
    if (!r.ok) setFormError(r.message);
    // si sale bien, la app entra sola (la sesión ya estaba abierta)
  };

  const row = (ok: boolean, text: string) => (
    <Text style={{ color: ok ? theme.gnd : theme.muted, fontSize: 12, lineHeight: 18 }}>
      {ok ? '✓' : '○'} {text}
    </Text>
  );

  return (
    <AuthLayout
      theme={theme}
      title="Contraseña nueva"
      subtitle="Elige una contraseña que no hayas usado antes."
      footer={<LinkButton theme={theme} label="Cancelar" onPress={() => void cancelRecovery()} />}
    >
      {formError ? <Banner theme={theme} kind="error" text={formError} /> : null}
      <Field
        theme={theme}
        label="CONTRASEÑA NUEVA"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (errors.password) setErrors((x) => ({ ...x, password: null }));
        }}
        error={errors.password}
        secure
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => cfRef.current?.focus()}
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
          if (errors.confirm) setErrors((x) => ({ ...x, confirm: null }));
        }}
        error={errors.confirm}
        secure
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        inputRef={cfRef}
      />
      <PrimaryButton theme={theme} label="Guardar contraseña" onPress={submit} loading={busy} />
    </AuthLayout>
  );
}
