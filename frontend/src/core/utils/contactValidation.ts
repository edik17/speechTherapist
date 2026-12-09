export const VALID_SEDI = [
  'Ancona',
  'Jesi',
  'Sassoferrato',
  'Online / Da concordare',
] as const;

export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export interface ContactFormInput {
  nome: string;
  email: string;
  sede: string;
  messaggio: string;
  privacyAccepted: boolean;
  website?: string;
}

export interface ContactValidationResult {
  isValid: boolean;
  errors: {
    nome: string | null;
    email: string | null;
    messaggio: string | null;
    privacyAccepted: string | null;
  };
}

export function sanitizeSingleLine(value: string, maxLength: number): string {
  return String(value || '')
    .replace(/[\x00-\x1F\x7F\r\n"<>\\]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMessage(value: string, maxLength: number = 3000): string {
  return String(value || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isEmailValid(email: string): boolean {
  const cleaned = String(email || '').trim();
  if (!cleaned || cleaned.length > 120 || /[\r\n\x00-\x1F\x7F]/.test(cleaned)) {
    return false;
  }
  return EMAIL_REGEX.test(cleaned);
}

export function resolveValidSede(sede?: string | null): string {
  const normalized = String(sede || '').trim().toLowerCase();
  return VALID_SEDI.find((s) => s.toLowerCase() === normalized) || 'Ancona';
}

export function validateContactForm(data: ContactFormInput): ContactValidationResult {
  const cleanNome = sanitizeSingleLine(data.nome, 100);
  const trimmedNome = String(data.nome || '').trim();
  const trimmedEmail = String(data.email || '').trim();
  const cleanMessaggio = sanitizeMessage(data.messaggio, 3000);

  let nomeError: string | null = null;
  if (!trimmedNome) {
    nomeError = 'Inserisci il tuo nome e cognome per poterti rispondere';
  } else if (cleanNome.length < 2) {
    nomeError = 'Inserisci un nome valido (almeno 2 caratteri)';
  }

  let emailError: string | null = null;
  if (!trimmedEmail) {
    emailError = "L'email è necessaria per poterti ricontattare";
  } else if (!isEmailValid(trimmedEmail)) {
    emailError = 'Inserisci un indirizzo email valido (es. nome@dominio.it)';
  }

  let messaggioError: string | null = null;
  if (!String(data.messaggio || '').trim()) {
    messaggioError = 'Scrivi brevemente due righe sulla tua richiesta';
  } else if (cleanMessaggio.length < 5) {
    messaggioError = 'Il messaggio deve contenere almeno 5 caratteri';
  }

  const privacyError = !data.privacyAccepted
    ? 'È necessario esprimere il consenso al trattamento dati per procedere.'
    : null;

  return {
    isValid: !nomeError && !emailError && !messaggioError && !privacyError,
    errors: {
      nome: nomeError,
      email: emailError,
      messaggio: messaggioError,
      privacyAccepted: privacyError,
    },
  };
}
