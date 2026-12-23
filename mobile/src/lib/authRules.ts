// Reglas de validación y mensajes de error de la cuenta (v1.10). Funciones puras, sin red.

export function normalizeEmail(v: string): string {
  return v.trim().toLowerCase();
}

export function validateEmail(v: string): string | null {
  const e = normalizeEmail(v);
  if (!e) return 'Escribe tu correo.';
  if (e.length > 254) return 'El correo es demasiado largo.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return 'Escribe un correo válido, por ejemplo nombre@correo.com.';
  return null;
}

export interface PasswordChecks {
  length: boolean;
  letter: boolean;
  number: boolean;
}
export function passwordChecks(pw: string): PasswordChecks {
  return { length: pw.length >= 8, letter: /[A-Za-z]/.test(pw), number: /[0-9]/.test(pw) };
}

export function validatePassword(pw: string, avoid: string[] = []): string | null {
  if (!pw) return 'Escribe una contraseña.';
  const c = passwordChecks(pw);
  if (!c.length) return 'Usa al menos 8 caracteres.';
  if (pw.length > 72) return 'La contraseña es demasiado larga (máximo 72 caracteres).';
  if (!c.letter || !c.number) return 'Debe incluir al menos una letra y un número.';
  const low = pw.toLowerCase();
  if (avoid.some((a) => a.length >= 3 && low.includes(a.toLowerCase()))) return 'No uses tu correo o tu usuario dentro de la contraseña.';
  return null;
}

export function validatePasswordMatch(pw: string, confirm: string): string | null {
  if (!confirm) return 'Repite la contraseña.';
  return pw === confirm ? null : 'Las contraseñas no coinciden.';
}

export function normalizeUsername(v: string): string {
  return v.trim().toLowerCase();
}
export function validateUsername(v: string): string | null {
  const u = normalizeUsername(v);
  if (!u) return 'Elige un nombre de usuario.';
  if (u.length < 3) return 'Debe tener al menos 3 caracteres.';
  if (u.length > 20) return 'Máximo 20 caracteres.';
  if (!/^[a-z0-9_]+$/.test(u)) return 'Solo letras sin tilde, números y guion bajo (_).';
  return null;
}

export function validateFullName(v: string): string | null {
  const n = v.trim();
  if (n.length > 60) return 'Máximo 60 caracteres.';
  return null;
}

export function validateCode(v: string): string | null {
  const c = v.trim();
  if (!c) return 'Escribe el código que llegó a tu correo.';
  if (!/^\d{6,8}$/.test(c)) return 'El código tiene 6 dígitos y solo números.';
  return null;
}

export interface AuthFailure {
  code: string;
  message: string;
}

interface RawAuthError {
  message?: string;
  code?: string;
  status?: number;
  name?: string;
}

// Convierte los errores de Supabase en mensajes claros en español (nunca muestra texto técnico).
export function mapAuthError(err: RawAuthError | null | undefined): AuthFailure {
  const code = err?.code ?? '';
  const msg = err?.message ?? '';
  const net = (c: string) => ({ code: c, message: 'Sin conexión con el servidor. Revisa tu internet e inténtalo de nuevo.' });
  if (err?.name === 'AuthRetryableFetchError' || err?.status === 0 || /network request failed|failed to fetch|fetch failed|network/i.test(msg)) return net('network');

  switch (code) {
    case 'invalid_credentials':
      return { code, message: 'Correo o contraseña incorrectos.' };
    case 'email_not_confirmed':
      return { code, message: 'Tu correo todavía no está verificado.' };
    case 'user_already_exists':
    case 'email_exists':
      return { code: 'user_already_exists', message: 'Ese correo ya tiene una cuenta. Inicia sesión o recupera tu contraseña.' };
    case 'weak_password':
      return { code, message: 'La contraseña es demasiado débil. Usa al menos 8 caracteres con letras y números.' };
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return { code: 'rate_limit', message: 'Hiciste muchas solicitudes seguidas. Espera unos minutos e inténtalo de nuevo.' };
    case 'otp_expired': // Supabase usa este código tanto para un código vencido como para uno incorrecto
      return { code: 'otp_invalid', message: 'El código es incorrecto o ya venció. Revisa el correo o pide uno nuevo.' };
    case 'same_password':
      return { code, message: 'La nueva contraseña debe ser distinta a la anterior.' };
    case 'signup_disabled':
      return { code, message: 'El registro está desactivado por ahora.' };
    case 'email_address_invalid':
    case 'validation_failed':
      return { code: 'invalid_email', message: 'El correo no es válido.' };
    case 'session_not_found':
    case 'refresh_token_not_found':
      return { code: 'session_expired', message: 'Tu sesión venció. Inicia sesión otra vez.' };
  }

  if (/invalid login credentials/i.test(msg)) return { code: 'invalid_credentials', message: 'Correo o contraseña incorrectos.' };
  if (/email not confirmed/i.test(msg)) return { code: 'email_not_confirmed', message: 'Tu correo todavía no está verificado.' };
  if (/already registered|already been registered/i.test(msg)) return { code: 'user_already_exists', message: 'Ese correo ya tiene una cuenta. Inicia sesión o recupera tu contraseña.' };
  if (/token has expired or is invalid|invalid.*(otp|token)|otp.*(invalid|expired)/i.test(msg)) return { code: 'otp_invalid', message: 'El código es incorrecto o ya venció. Revisa el correo o pide uno nuevo.' };
  if (/rate limit|too many|only request this after|security purposes/i.test(msg)) return { code: 'rate_limit', message: 'Hiciste muchas solicitudes seguidas. Espera un momento e inténtalo de nuevo.' };
  if (/different from the old password|same.*password/i.test(msg)) return { code: 'same_password', message: 'La nueva contraseña debe ser distinta a la anterior.' };
  if (/password should be|weak/i.test(msg)) return { code: 'weak_password', message: 'La contraseña es demasiado débil. Usa al menos 8 caracteres con letras y números.' };
  return { code: 'unknown', message: 'No se pudo completar la acción. Inténtalo de nuevo en un momento.' };
}
