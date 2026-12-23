import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { validateEmail } from '../../lib/authRules';
import type { ThemePalette } from '../../theme/colors';
import { AuthLayout, Banner, Field, LinkButton, PrimaryButton } from './components';

interface Props {
  theme: ThemePalette;
  onBack: () => void;
  onSent: (email: string) => void;
}

export function ForgotScreen({ theme, onBack, onSent }: Props) {
  const { requestReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    const bad = validateEmail(email);
    setError(bad);
    setFormError(null);
    if (bad) return;
    setBusy(true);
    const r = await requestReset(email);
    setBusy(false);
    if (r.ok) onSent(email);
    else setFormError(r.message);
  };

  return (
    <AuthLayout
      theme={theme}
      title="Recuperar contraseña"
      subtitle="Escribe tu correo y te enviaremos un código para elegir una contraseña nueva."
      footer={<LinkButton theme={theme} label="‹ Volver a iniciar sesión" onPress={onBack} />}
    >
      {formError ? <Banner theme={theme} kind="error" text={formError} /> : null}
      <Field
        theme={theme}
        label="CORREO"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (error) setError(null);
        }}
        onBlur={() => email && setError(validateEmail(email))}
        error={error}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="go"
        onSubmitEditing={submit}
        placeholder="nombre@correo.com"
      />
      <PrimaryButton theme={theme} label="Enviar código" onPress={submit} loading={busy} />
    </AuthLayout>
  );
}
