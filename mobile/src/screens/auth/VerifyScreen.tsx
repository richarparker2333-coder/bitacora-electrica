import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth, type OtpType } from '../../auth/AuthContext';
import { validateCode } from '../../lib/authRules';
import type { ThemePalette } from '../../theme/colors';
import { AuthLayout, Banner, Field, LinkButton, PrimaryButton, useCooldown } from './components';

interface Props {
  theme: ThemePalette;
  email: string;
  purpose: OtpType;
  onBack: () => void;
}

const RESEND_SECONDS = 60;

// Pantalla para escribir el código de 6 dígitos que llega por correo (registro o recuperación)
export function VerifyScreen({ theme, email, purpose, onBack }: Props) {
  const { verifyCode, resendCode } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, startWait] = useCooldown();

  useEffect(() => {
    startWait(RESEND_SECONDS); // se acaba de enviar un código
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async () => {
    if (busy) return;
    const bad = validateCode(code);
    setError(bad);
    setInfo(null);
    if (bad) return;
    setBusy(true);
    const r = await verifyCode(email, code, purpose);
    if (!r.ok) {
      setBusy(false);
      setError(r.message);
    }
    // si es correcto, la sesión se abre y la app cambia de pantalla sola
  };

  const resend = async () => {
    if (wait > 0) return;
    setError(null);
    const r = await resendCode(email, purpose);
    if (r.ok) {
      setInfo('Te enviamos un código nuevo. Revisa también la carpeta de spam.');
      startWait(RESEND_SECONDS);
    } else {
      setError(r.message);
      if (r.code === 'rate_limit') startWait(RESEND_SECONDS);
    }
  };

  return (
    <AuthLayout
      theme={theme}
      title="Revisa tu correo"
      subtitle={`Escribe el código de 6 dígitos que enviamos a ${email}.`}
      footer={<LinkButton theme={theme} label="‹ Volver" onPress={onBack} />}
    >
      {error ? <Banner theme={theme} kind="error" text={error} /> : null}
      {info ? <Banner theme={theme} kind="info" text={info} /> : null}
      <Field
        theme={theme}
        label="CÓDIGO"
        value={code}
        onChangeText={(v) => {
          setCode(v.replace(/\D/g, '').slice(0, 8));
          if (error) setError(null);
        }}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        returnKeyType="go"
        onSubmitEditing={submit}
        maxLength={8}
        placeholder="000000"
        letterSpaced
      />
      <PrimaryButton theme={theme} label={purpose === 'recovery' ? 'Continuar' : 'Verificar'} onPress={submit} loading={busy} />
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Text style={{ color: theme.muted, fontSize: 13 }}>¿No te llegó?</Text>
        <LinkButton theme={theme} label={wait > 0 ? `Pedir otro código en ${wait} s` : 'Enviar otro código'} onPress={resend} disabled={wait > 0} />
      </View>
    </AuthLayout>
  );
}
