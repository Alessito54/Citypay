/** Reglas de captura compartidas: el formulario y el servicio de autenticación nunca difieren. */

export const NAME_MIN = 5;
export const NAME_MAX = 60;
export const EMAIL_MAX = 254;
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 64;

/** Usuario@dominio.ext: sin espacios, sin puntos dobles ni al inicio/fin, extensión de 2+ letras. */
export const EMAIL_RE = /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

/** Letras (con acentos y ñ), espacios, apóstrofo, guion y punto. */
const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;

export const normalizeEmail = (v: string) => v.trim().toLowerCase();
export const normalizeName = (v: string) => v.trim().replace(/\s+/g, ' ');

export const isEmail = (v: string) => {
  const e = normalizeEmail(v);
  return e.length <= EMAIL_MAX && e.split('@')[0].length <= 64 && EMAIL_RE.test(e);
};

export function nameError(raw: string): string | undefined {
  const name = normalizeName(raw);
  if (!name) return 'Escribe tu nombre completo.';
  if (name.length < NAME_MIN) return `El nombre debe tener al menos ${NAME_MIN} caracteres.`;
  if (name.length > NAME_MAX) return `El nombre no puede pasar de ${NAME_MAX} caracteres.`;
  if (!NAME_RE.test(name)) return 'El nombre solo puede llevar letras, espacios, guion y apóstrofo.';
  const words = name.split(' ').filter((w) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/.test(w));
  if (words.length < 2) return 'Escribe tu nombre y al menos un apellido.';
  return undefined;
}

export function emailError(raw: string): string | undefined {
  const email = normalizeEmail(raw);
  if (!email) return 'Escribe tu correo electrónico.';
  if (email.length > EMAIL_MAX) return 'El correo es demasiado largo.';
  if (!isEmail(email)) return 'Revisa el formato del correo (ejemplo: nombre@correo.com).';
  return undefined;
}

export interface PasswordRule {
  id: string;
  label: string;
  ok: boolean;
}

/** Requisitos de una contraseña nueva, para mostrarlos como lista y validar. */
export function passwordRules(password: string, ctx: { email?: string; name?: string } = {}): PasswordRule[] {
  const lower = password.toLowerCase();
  const personal = [
    normalizeEmail(ctx.email ?? '').split('@')[0],
    ...normalizeName(ctx.name ?? '').toLowerCase().split(' '),
  ].filter((p) => p && p.length >= 4);
  return [
    { id: 'len', label: `Entre ${MIN_PASSWORD} y ${MAX_PASSWORD} caracteres`, ok: password.length >= MIN_PASSWORD && password.length <= MAX_PASSWORD },
    { id: 'upper', label: 'Una letra mayúscula', ok: /[A-ZÁÉÍÓÚÑ]/.test(password) },
    { id: 'lower', label: 'Una letra minúscula', ok: /[a-záéíóúñ]/.test(password) },
    { id: 'digit', label: 'Un número', ok: /\d/.test(password) },
    { id: 'symbol', label: 'Un símbolo (por ejemplo ! # $ - _)', ok: /[^A-Za-z0-9ÁÉÍÓÚÑáéíóúñ\s]/.test(password) },
    { id: 'space', label: 'Sin espacios', ok: password.length > 0 && !/\s/.test(password) },
    { id: 'personal', label: 'Que no contenga tu nombre ni tu correo', ok: password.length > 0 && !personal.some((p) => lower.includes(p)) },
  ];
}

export function newPasswordError(password: string, ctx: { email?: string; name?: string } = {}): string | undefined {
  if (!password) return 'Escribe una contraseña.';
  const missing = passwordRules(password, ctx).find((r) => !r.ok);
  return missing ? `La contraseña no cumple: ${missing.label.toLowerCase()}.` : undefined;
}
