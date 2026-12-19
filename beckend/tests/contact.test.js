const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const nodemailer = require('nodemailer');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('contactController.addContact - honeypot silently returns 200 without sending email', async () => {
  let sendCalled = false;
  const origCreateTransport = nodemailer.createTransport;
  nodemailer.createTransport = () => ({
    sendMail: async () => {
      sendCalled = true;
    },
  });

  delete require.cache[require.resolve('../controllers/contactController')];
  const { addContact } = require('../controllers/contactController');

  try {
    const req = {
      body: {
        nome: 'Mario Rossi',
        email: 'mario@example.com',
        messaggio: 'Vorrei informazioni.',
        website: 'https://spam.example.com',
      },
    };
    const res = createMockRes();
    await addContact(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(sendCalled, false);
  } finally {
    nodemailer.createTransport = origCreateTransport;
  }
});

test('contactController.addContact - rejects invalid types, CRLF email, short message, and privacyAccepted=false', async () => {
  delete require.cache[require.resolve('../controllers/contactController')];
  const { addContact } = require('../controllers/contactController');

  // Non-string fields
  let res = createMockRes();
  await addContact({ body: { nome: ['Mario'], email: 'a@b.it', messaggio: 'Ciao mondo' } }, res);
  assert.equal(res.statusCode, 400);

  // privacyAccepted missing or false
  res = createMockRes();
  await addContact(
    { body: { nome: 'Mario', email: 'a@b.it', messaggio: 'Ciao mondo' } },
    res
  );
  assert.equal(res.statusCode, 400);

  res = createMockRes();
  await addContact(
    { body: { nome: 'Mario', email: 'a@b.it', messaggio: 'Ciao mondo', privacyAccepted: false } },
    res
  );
  assert.equal(res.statusCode, 400);

  // CRLF injection in email
  res = createMockRes();
  await addContact(
    {
      body: {
        nome: 'Mario Rossi',
        email: 'mario@example.com\r\nBcc: attacker@evil.com',
        messaggio: 'Richiesta valida',
        privacyAccepted: true,
      },
    },
    res
  );
  assert.equal(res.statusCode, 400);

  // Name too short after stripping dangerous chars
  res = createMockRes();
  await addContact({ body: { nome: '<"a">', email: 'mario@example.com', messaggio: 'Richiesta valida', privacyAccepted: true } }, res);
  assert.equal(res.statusCode, 400);

  // Message too short
  res = createMockRes();
  await addContact({ body: { nome: 'Mario Rossi', email: 'mario@example.com', messaggio: 'Ciao', privacyAccepted: true } }, res);
  assert.equal(res.statusCode, 400);
});

test('contactController.addContact - sanitizes nome/sede and sends email on valid input', async () => {
  let capturedMail = null;
  const origCreateTransport = nodemailer.createTransport;
  const origUser = process.env.SMTP_USER;
  const origPass = process.env.SMTP_PASS;
  const origTo = process.env.MAIL_TO;

  process.env.SMTP_USER = 'studio@example.com';
  process.env.SMTP_PASS = 'app-pass';
  process.env.MAIL_TO = 'dest@example.com';

  nodemailer.createTransport = () => ({
    sendMail: async (opts) => {
      capturedMail = opts;
      return { messageId: 'test-id' };
    },
  });

  delete require.cache[require.resolve('../controllers/contactController')];
  const { addContact } = require('../controllers/contactController');

  try {
    const req = {
      body: {
        nome: 'Maria\r\n"Rossi"<script>',
        email: '  Maria.Rossi@Example.COM ',
        sede: 'Ancona\r\nBcc:evil',
        messaggio: '  Buongiorno, vorrei prenotare un colloquio.  ',
        privacyAccepted: true,
      },
    };
    const res = createMockRes();
    await addContact(req, res);

    assert.equal(res.statusCode, 200);
    assert.ok(capturedMail);
    assert.equal(capturedMail.replyTo, 'maria.rossi@example.com');
    assert.equal(capturedMail.to, 'dest@example.com');
    assert.ok(!/[\r\n"<>]/.test(capturedMail.subject));
    assert.equal(capturedMail.from, '"MariaRossiscript" <studio@example.com>');
  } finally {
    nodemailer.createTransport = origCreateTransport;
    process.env.SMTP_USER = origUser;
    process.env.SMTP_PASS = origPass;
    process.env.MAIL_TO = origTo;
  }
});

test('netlify/functions/contacts.js & frontend/netlify/functions/contact.js - validation, escaping, and limits', async () => {
  const Module = require('node:module');
  let capturedMail = null;
  const origLoad = Module._load;
  const origUser = process.env.SMTP_USER;
  const origPass = process.env.SMTP_PASS;

  process.env.SMTP_USER = 'studio@example.com';
  process.env.SMTP_PASS = 'app-pass';

  const mockNodemailer = {
    createTransport: () => ({
      sendMail: async (opts) => {
        capturedMail = opts;
        return { messageId: 'netlify-id' };
      },
    }),
  };

  Module._load = function (request, parent, isMain) {
    if (request === 'nodemailer') {
      return mockNodemailer;
    }
    return origLoad.apply(this, arguments);
  };

  const cjsFnPath = path.resolve(__dirname, '../../netlify/functions/contacts.js');
  delete require.cache[require.resolve(cjsFnPath)];
  const { handler: cjsHandler } = require(cjsFnPath);
  const esmFn = await import('../../frontend/netlify/functions/contact.js');

  try {
    // Method not allowed
    const methodRes = await esmFn.handler({ httpMethod: 'GET' });
    assert.equal(methodRes.statusCode, 405);

    // Oversized payload
    const largeRes = await esmFn.handler({ httpMethod: 'POST', body: 'a'.repeat(16000) });
    assert.equal(largeRes.statusCode, 413);

    // Invalid JSON
    const badJsonRes = await esmFn.handler({ httpMethod: 'POST', body: '{bad' });
    assert.equal(badJsonRes.statusCode, 400);

    // HTML escaping helper
    const escaped = esmFn.escapeHtml('<script>alert("xss")</script>');
    assert.equal(escaped, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');

    // CJS Netlify function valid submission
    const okRes = await cjsHandler({
      httpMethod: 'POST',
      body: JSON.stringify({
        nome: 'Luca Bianchi',
        email: 'luca@example.com',
        sede: 'Jesi',
        messaggio: 'Salve, vorrei informazioni.',
        privacyAccepted: true,
      }),
    });
    assert.equal(okRes.statusCode, 200);
    assert.ok(capturedMail);
    assert.equal(capturedMail.replyTo, 'luca@example.com');
  } finally {
    Module._load = origLoad;
    process.env.SMTP_USER = origUser;
    process.env.SMTP_PASS = origPass;
  }
});

test('frontend contactValidation.ts and url.ts - validate form rules and https URLs', async () => {
  const validationMod = await import('../../frontend/src/core/utils/contactValidation.ts');
  const urlMod = await import('../../frontend/src/shared/utils/url.ts');

  const invalid = validationMod.validateContactForm({
    nome: 'A',
    email: 'not-an-email',
    sede: 'Ancona',
    messaggio: 'Hey',
    privacyAccepted: false,
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.nome);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.messaggio);
  assert.ok(invalid.errors.privacyAccepted);

  const valid = validationMod.validateContactForm({
    nome: 'Giulia Verdi',
    email: 'giulia.verdi@example.it',
    sede: 'Jesi',
    messaggio: 'Vorrei fissare un primo colloquio.',
    privacyAccepted: true,
  });
  assert.equal(valid.isValid, true);

  assert.equal(urlMod.toSafeHttpsUrl('javascript:alert(1)', 'https://fallback.test/'), 'https://fallback.test/');
  assert.equal(urlMod.toSafeHttpsUrl('https://user:pass@evil.test/', 'https://fallback.test/'), 'https://fallback.test/');
  assert.equal(urlMod.toSafeHttpsUrl('https://www.google.com/maps'), 'https://www.google.com/maps');
});
