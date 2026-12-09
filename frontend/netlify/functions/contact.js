const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveAllowedOrigin(requestOrigin) {
  const configured = (process.env.ALLOWED_ORIGINS || 'https://eleonora-mariotti-logopedista.web.app')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (requestOrigin && configured.includes(requestOrigin)) {
    return requestOrigin;
  }
  return configured[0] || 'https://eleonora-mariotti-logopedista.web.app';
}

export const handler = async (event) => {
  const requestOrigin = event.headers?.origin || event.headers?.Origin || '';
  const headers = {
    'Access-Control-Allow-Origin': resolveAllowedOrigin(requestOrigin),
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: 'Method Not Allowed' }),
    };
  }

  if (event.body && event.body.length > 15360) {
    return {
      statusCode: 413,
      headers,
      body: JSON.stringify({ message: 'Payload too large (max 15KB).' }),
    };
  }

  let data;
  try {
    data = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: 'Invalid JSON payload' }),
    };
  }

  const body = data && typeof data === 'object' ? data : {};
  const rawName = body.nome ?? body.name;
  const rawEmail = body.email;
  const rawMessage = body.messaggio ?? body.message;
  const rawPhone = body.phone;
  const rawSede = body.sede;
  const { privacyAccepted, website, _gotcha } = body;

  if (String(website || '').trim() || String(_gotcha || '').trim()) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, message: 'Messaggio inviato correttamente!' }),
    };
  }

  if (
    typeof rawName !== 'string' ||
    typeof rawEmail !== 'string' ||
    typeof rawMessage !== 'string' ||
    !rawName.trim() ||
    !rawEmail.trim() ||
    !rawMessage.trim()
  ) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: 'Missing required fields' }),
    };
  }

  if (privacyAccepted === false) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: 'Privacy consent is required' }),
    };
  }

  const cleanName = rawName.replace(/[\x00-\x1F\x7F\r\n"<>\\]/g, '').trim().substring(0, 100);
  if (cleanName.length < 2) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: 'Invalid name' }),
    };
  }

  const cleanEmail = rawEmail.trim().toLowerCase().substring(0, 120);
  if (!EMAIL_REGEX.test(cleanEmail) || /[\r\n\x00-\x1F\x7F]/.test(cleanEmail)) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: 'Invalid email address' }),
    };
  }

  const cleanPhone =
    typeof rawPhone === 'string'
      ? rawPhone.replace(/[\x00-\x1F\x7F\r\n"<>\\]/g, '').trim().substring(0, 30)
      : '';
  const cleanSede =
    typeof rawSede === 'string'
      ? rawSede.replace(/[\x00-\x1F\x7F\r\n"<>\\]/g, '').trim().substring(0, 80)
      : '';
  const cleanMessage = rawMessage
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .substring(0, 3000);

  if (cleanMessage.length < 5) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: 'Message too short' }),
    };
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const mailTo = process.env.MAIL_TO || smtpUser || 'mariotti.eleonora14@gmail.com';

  if (!smtpUser || !smtpPass) {
    console.error('SMTP credentials not configured');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Service temporarily unavailable' }),
    };
  }

  try {
    const { default: nodemailer } = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM || smtpUser,
      to: mailTo,
      replyTo: cleanEmail,
      subject: `Nuovo messaggio dal sito – ${cleanName}`,
      text: `Nome: ${cleanName}\nEmail: ${cleanEmail}\nTelefono: ${cleanPhone || '-'}\nSede: ${cleanSede || '-'}\n\n${cleanMessage}`,
      html: `<p><strong>Nome:</strong> ${escapeHtml(cleanName)}</p>
             <p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
             <p><strong>Telefono:</strong> ${escapeHtml(cleanPhone || '-')}</p>
             <p><strong>Sede:</strong> ${escapeHtml(cleanSede || '-')}</p>
             <p><strong>Messaggio:</strong><br>${escapeHtml(cleanMessage).replace(/\n/g, '<br>')}</p>`,
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, id: info.messageId, message: 'Messaggio inviato correttamente!' }),
    };
  } catch (err) {
    console.error('Contact function error:', err.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error' }),
    };
  }
};