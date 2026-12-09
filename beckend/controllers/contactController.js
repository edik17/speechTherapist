const nodemailer = require("nodemailer");

// 1. Configurazione Transporter con credenziali da variabili d'ambiente e timeout
const transporter = nodemailer.createTransport({
  service: 'gmail',
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Regex RFC 5322 semplificata per validazione email
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// 2. Controller invio messaggio con validazione, sanitizzazione anti-CRLF e honeypot
exports.addContact = async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { nome, email, messaggio, sede, privacyAccepted, website, _gotcha } = body;

  // 1. Protezione Anti-Bot Honeypot: se il campo nascosto è compilato, scarta silenziosamente
  if (String(website || '').trim() || String(_gotcha || '').trim()) {
    console.warn("🛡️ Bot rilevato tramite campo honeypot. Richiesta scartata.");
    return res.status(200).json({ message: "Messaggio inviato correttamente!" });
  }

  // 2. Validazione presenza e tipo campi obbligatori
  if (typeof nome !== 'string' || typeof email !== 'string' || typeof messaggio !== 'string' ||
      !nome.trim() || !email.trim() || !messaggio.trim()) {
    return res.status(400).json({ message: "Tutti i campi obbligatori (Nome, Email, Messaggio) devono essere compilati." });
  }

  if (privacyAccepted === false) {
    return res.status(400).json({ message: "È necessario esprimere il consenso al trattamento dati per procedere." });
  }

  // 3. Sanitizzazione e validazione anti-CRLF e control chars su 'nome'
  const cleanNome = nome
    .replace(/[\x00-\x1F\x7F\r\n"<>\\]/g, '')
    .trim()
    .substring(0, 100);

  if (cleanNome.length < 2) {
    return res.status(400).json({ message: "Inserisci un nome valido (almeno 2 caratteri)." });
  }

  // 4. Validazione formato e sicurezza su 'email'
  const cleanEmail = email.trim().toLowerCase().substring(0, 120);
  if (!EMAIL_REGEX.test(cleanEmail) || /[\r\n\x00-\x1F\x7F]/.test(cleanEmail)) {
    return res.status(400).json({ message: "Inserisci un indirizzo email valido (es. nome@dominio.it)." });
  }

  // 5. Sanitizzazione 'sede'
  const cleanSede = (typeof sede === 'string' ? sede : 'Generale')
    .replace(/[\x00-\x1F\x7F\r\n"<>\\]/g, '')
    .trim()
    .substring(0, 80) || 'Generale';

  // 6. Validazione 'messaggio' (preserva newline/tab, rimuove altri control chars)
  const cleanMessaggio = messaggio
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .substring(0, 3000);
  if (cleanMessaggio.length < 5) {
    return res.status(400).json({ message: "Il messaggio deve contenere almeno 5 caratteri." });
  }

  const recipient = process.env.MAIL_TO || process.env.SMTP_USER;
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !recipient) {
    console.error("❌ ERRORE CONFIGURAZIONE: credenziali SMTP o MAIL_TO non impostate nelle variabili d'ambiente.");
    return res.status(500).json({
      message: "Servizio di messaggistica temporaneamente non disponibile. Ti invitiamo a contattarmi telefonicamente."
    });
  }

  // 7. Preparazione opzioni email con header sanitizzati (solo testo, nessun HTML non escapato)
  const mailOptions = {
    from: `"${cleanNome}" <${process.env.SMTP_USER}>`,
    replyTo: cleanEmail,
    to: recipient,
    subject: `Messaggio dal sito web (${cleanSede}): ${cleanNome}`,
    text: `Hai ricevuto un nuovo contatto dal sito web.\n\nNome: ${cleanNome}\nEmail Paziente: ${cleanEmail}\nSede preferita: ${cleanSede}\n\nMessaggio:\n${cleanMessaggio}`
  };

  // 8. Invio effettivo con gestione errori sicura (No Information Disclosure, No PII nei log)
  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email di contatto inviata con successo (sede: ${cleanSede}).`);
    return res.status(200).json({ message: "Messaggio inviato correttamente!" });
  } catch (error) {
    // Il log dettagliato rimane confinato sul server protetto
    console.error("❌ ERRORE NODEMAILER DURANTE L'INVIO:", error.message || error);
    // Risposta neutra e rassicurante al client: nessun dato o errore interno esposto
    return res.status(500).json({
      message: "Si è verificato un errore durante l'invio della richiesta. Riprova più tardi o contattami telefonicamente."
    });
  }
};
