import { emailError, MAX_PASSWORD, nameError, newPasswordError } from '@/lib/validation';

export type AuthMode = 'login' | 'register' | 'forgot';
export type AuthErrors = { name?: string; email?: string; password?: string; confirm?: string };

export const AUTH_COPY: Record<AuthMode, { title: string; sub: string; cta: string }> = {
  login: { title: '¡Bienvenido!', sub: 'Inicia sesión para continuar', cta: 'Iniciar sesión' },
  register: { title: 'Crear cuenta', sub: 'Regístrate para realizar trámites y reportes', cta: 'Crear mi cuenta' },
  forgot: { title: 'Recuperar acceso', sub: 'Escribe tu correo y te enviaremos instrucciones', cta: 'Enviar instrucciones' },
};

/** Validación en el dispositivo: el usuario ve qué corregir junto al campo, antes de ir a la red. */
export function validateAuth(
  mode: AuthMode,
  name: string,
  email: string,
  password: string,
  confirm = '',
): AuthErrors {
  const e: AuthErrors = {};
  if (mode === 'register') e.name = nameError(name);
  e.email = emailError(email);
  if (mode === 'login') {
    if (!password) e.password = 'Escribe tu contraseña.';
    else if (password.length > MAX_PASSWORD) e.password = 'Correo o contraseña incorrectos.';
  }
  if (mode === 'register') {
    e.password = newPasswordError(password, { email, name });
    if (!e.password) {
      if (!confirm) e.confirm = 'Vuelve a escribir tu contraseña.';
      else if (confirm !== password) e.confirm = 'Las contraseñas no coinciden.';
    }
  }
  return Object.fromEntries(Object.entries(e).filter(([, v]) => v)) as AuthErrors;
}
