import React, { useState } from 'react';
import { useAuth, type OtpType } from '../../auth/AuthContext';
import type { ThemePalette } from '../../theme/colors';
import { ForgotScreen } from './ForgotScreen';
import { LoginScreen } from './LoginScreen';
import { RegisterScreen } from './RegisterScreen';
import { ResetScreen } from './ResetScreen';
import { VerifyScreen } from './VerifyScreen';

type Step =
  | { name: 'login' }
  | { name: 'register' }
  | { name: 'forgot' }
  | { name: 'verify'; email: string; purpose: OtpType };

// Decide qué pantalla de cuenta mostrar (se usa cuando no hay sesión o se está cambiando la contraseña)
export function AuthGate({ theme }: { theme: ThemePalette }) {
  const { recovering } = useAuth();
  const [step, setStep] = useState<Step>({ name: 'login' });

  if (recovering) return <ResetScreen theme={theme} />;

  switch (step.name) {
    case 'register':
      return (
        <RegisterScreen
          theme={theme}
          onLogin={() => setStep({ name: 'login' })}
          onVerify={(email) => setStep({ name: 'verify', email, purpose: 'signup' })}
        />
      );
    case 'forgot':
      return (
        <ForgotScreen
          theme={theme}
          onBack={() => setStep({ name: 'login' })}
          onSent={(email) => setStep({ name: 'verify', email, purpose: 'recovery' })}
        />
      );
    case 'verify':
      return (
        <VerifyScreen
          theme={theme}
          email={step.email}
          purpose={step.purpose}
          onBack={() => setStep(step.purpose === 'recovery' ? { name: 'forgot' } : { name: 'login' })}
        />
      );
    default:
      return (
        <LoginScreen
          theme={theme}
          onRegister={() => setStep({ name: 'register' })}
          onForgot={() => setStep({ name: 'forgot' })}
          onNeedVerify={(email) => setStep({ name: 'verify', email, purpose: 'signup' })}
        />
      );
  }
}
