import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  Clock,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { FadeUp } from '../../app/components/FadeUp';
import { MatFormField, MatInput, MatTextarea, MatSelect } from '../../app/components/MatFormField';
import { MatCheckbox } from '../../app/components/MatCheckbox';
import { MatButton } from '../../app/components/MatButton';
import { matSnackBar } from '../../app/components/MatSnackBar';
import {
  validateContactForm,
  resolveValidSede,
  sanitizeSingleLine,
  sanitizeMessage,
} from '../../core/utils/contactValidation';
import './ContattiPage.scss';

const WEEKLY_SCHEDULE = [
  { day: 'Lunedì', location: 'Sassoferrato', hours: '09:00 - 20:00', dayIndex: 1, note: 'Studio a Modo Mio — Via Roma 39' },
  { day: 'Martedì', location: 'Ancona', hours: '09:00 - 20:00', dayIndex: 2, note: 'DSA E NON SOLO — Via Rossa Guido, 8' },
  { day: 'Mercoledì', location: 'Jesi', hours: '09:00 - 20:00', dayIndex: 3, note: 'e-Movere — Viale Gallodoro, 70/a' },
  { day: 'Giovedì', location: 'Sassoferrato', hours: '09:00 - 20:00', dayIndex: 4, note: 'Studio a Modo Mio — Via Roma 39' },
  { day: 'Venerdì', location: 'Ancona', hours: '09:00 - 20:00', dayIndex: 5, note: 'DSA E NON SOLO — Via Rossa Guido, 8' },
];

export function ContattiPage() {
  const [searchParams] = useSearchParams();
  const sedeParam = searchParams.get('sede');
  const matchedSede = resolveValidSede(sedeParam);

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    sede: matchedSede,
    messaggio: '',
    privacyAccepted: false,
    website: '', // Honeypot
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fallbackMailtoUrl, setFallbackMailtoUrl] = useState<string | null>(null);

  const isToday = (dayIndex: number): boolean => {
    return new Date().getDay() === dayIndex;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const validation = validateContactForm(formData);
  const nomeError = touched.nome ? validation.errors.nome : null;
  const emailError = touched.email ? validation.errors.email : null;
  const messaggioError = touched.messaggio ? validation.errors.messaggio : null;
  const privacyError = touched.privacyAccepted ? validation.errors.privacyAccepted : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({
      nome: true,
      email: true,
      messaggio: true,
      privacyAccepted: true,
    });

    if (!validation.isValid) {
      matSnackBar.open('Per favore compila tutti i campi obbligatori contrassegnati.', 'OK');
      return;
    }

    setIsSubmitting(true);

    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const apiUrl = isLocal ? 'http://localhost:8080/api/contacts' : '/api/contacts';

    const sanitizedPayload = {
      nome: sanitizeSingleLine(formData.nome, 100),
      email: formData.email.trim().toLowerCase().slice(0, 120),
      sede: resolveValidSede(formData.sede),
      messaggio: sanitizeMessage(formData.messaggio, 3000),
      privacyAccepted: formData.privacyAccepted,
      website: formData.website,
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitizedPayload),
        signal: AbortSignal.timeout(10000),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      if (response.status === 400 || response.status === 429) {
        const errBody = isJson ? await response.json().catch(() => null) : null;
        const serverMsg =
          errBody && typeof errBody.message === 'string'
            ? errBody.message
            : 'Controlla i dati inseriti o riprova tra qualche minuto.';
        matSnackBar.open(serverMsg, 'OK');
        return;
      }

      if (!response.ok || !isJson) {
        throw new Error(`HTTP ${response.status}`);
      }
      await response.json();

      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Ignora errori non critici dell'animazione
      }

      matSnackBar.open('Grazie per averci scritto! Ti risponderemo al più presto. 📩', 'Chiudi');
      setFallbackMailtoUrl(null);
      setFormData({
        nome: '',
        email: '',
        sede: 'Ancona',
        messaggio: '',
        privacyAccepted: false,
        website: '',
      });
      setTouched({});
    } catch {
      const subject = encodeURIComponent(
        `Richiesta di contatto da ${sanitizedPayload.nome} - Sede: ${sanitizedPayload.sede}`
      );
      const body = encodeURIComponent(
        `Nome e Cognome: ${sanitizedPayload.nome}\nEmail: ${sanitizedPayload.email}\nSede scelta: ${sanitizedPayload.sede}\n\nMessaggio:\n${sanitizedPayload.messaggio}`
      );
      const mailtoHref = `mailto:mariotti.eleonora14@gmail.com?subject=${subject}&body=${body}`;
      setFallbackMailtoUrl(mailtoHref);

      matSnackBar.open(
        'Invio automatico non disponibile al momento. Usa il pulsante email qui sotto per inviare la richiesta precompilata; i tuoi dati restano nel modulo.',
        'OK',
        { duration: 6500 }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-editorial-container">
      <FadeUp as="div" className="contact-header">
        <h1>Contatti &amp; Ricevimento</h1>
        <p className="contact-lead">
          Ricevo su appuntamento ad <strong>Ancona</strong>, <strong>Jesi</strong> e <strong>Sassoferrato</strong>. Contattami per informazioni, consulenze o per fissare un primo colloquio conoscitivo.
        </p>
      </FadeUp>

      {/* ============================================ */}
      {/* SEZIONE 1: CALENDARIO SETTIMANALE DEGLI ORARI */}
      {/* ============================================ */}
      <FadeUp as="section" className="schedule-section card">
        <div className="section-title-row">
          <div className="icon-circle" aria-hidden="true">
            <Calendar size={22} aria-hidden="true" />
          </div>
          <div>
            <h2>Orari &amp; Disponibilità Settimanale</h2>
            <span className="section-subtitle">Presenza programmata nei singoli studi professionali</span>
          </div>
        </div>

        <div className="schedule-grid">
          {WEEKLY_SCHEDULE.map((item) => (
            <div
              key={item.day}
              className={`day-card ${isToday(item.dayIndex) ? 'is-today' : ''}`}
            >
              {isToday(item.dayIndex) && (
                <span className="today-indicator">
                  <span aria-hidden="true">📍</span> OGGI IN SEDE
                </span>
              )}
              <div className="day-header">
                <span className="day-name">{item.day}</span>
              </div>
              <div className="day-body">
                <div className="location-name">{item.location}</div>
                <div className="hours-row">
                  <Clock size={14} aria-hidden="true" />
                  <span>{item.hours}</span>
                </div>
                <span className="note-pill">{item.note}</span>
              </div>
            </div>
          ))}
        </div>
      </FadeUp>

      {/* ============================================ */}
      {/* BANNER DI RINVIO ALLA PAGINA SEDI            */}
      {/* ============================================ */}
      <FadeUp className="sedi-reference-banner card">
        <div className="banner-content">
          <div className="banner-icon-wrap" aria-hidden="true">
            <MapPin size={24} aria-hidden="true" />
          </div>
          <div className="banner-text">
            <h3>Cerchi la posizione esatta e le indicazioni stradali delle strutture?</h3>
            <p>
              Consulta le schede dettagliate delle 3 sedi operative (Ancona, Jesi, Sassoferrato) con mappe interattive OpenStreetMap e navigazione GPS rapida.
            </p>
          </div>
        </div>
        <MatButton variant="stroked" to="/sedi" className="btn-sedi-link">
          <span>Consulta le Sedi sul Territorio</span>
          <ArrowRight size={16} aria-hidden="true" />
        </MatButton>
      </FadeUp>

      {/* ============================================ */}
      {/* SEZIONE 3: MODULO CONTATTI ZERO-ANSIA        */}
      {/* ============================================ */}
      <FadeUp as="section" className="contact-form-section">
        <div className="contact-grid">
          {/* Colonna Recapiti Diretti */}
          <div className="info-card card">
            <div className="contact-doctor-portrait">
              <img
                src="/assets/images/foto-eleonora-doc1.png"
                alt="Dott.ssa Eleonora Mariotti Logopedista in studio"
                className="doctor-photo"
                loading="lazy"
              />
              <div className="doctor-info-overlay">
                <span className="doc-role-badge">Dott.ssa Eleonora Mariotti</span>
                <p className="doc-quote">
                  «Ricevo su appuntamento ad Ancona, Jesi e Sassoferrato con la massima cura e ascolto.»
                </p>
              </div>
            </div>

            <div className="info-card-header">
              <h3>Recapiti Rapidi</h3>
              <p>Se preferisci un contatto telefonico immediato o un messaggio WhatsApp:</p>
            </div>

            <div className="info-list">
              <div className="info-item">
                <div className="icon-wrapper" aria-hidden="true">
                  <Phone size={20} aria-hidden="true" />
                </div>
                <div>
                  <span className="info-label">Telefono &amp; WhatsApp</span>
                  <a href="tel:+393661460520" className="info-val">
                    +39 366 146 0520
                  </a>
                </div>
              </div>

              <div className="info-item">
                <div className="icon-wrapper" aria-hidden="true">
                  <Mail size={20} aria-hidden="true" />
                </div>
                <div>
                  <span className="info-label">Email Professionale</span>
                  <a href="mailto:mariotti.eleonora14@gmail.com" className="info-val">
                    mariotti.eleonora14&#64;gmail.com
                  </a>
                </div>
              </div>

              <div className="info-item">
                <div className="icon-wrapper" aria-hidden="true">
                  <MapPin size={20} aria-hidden="true" />
                </div>
                <div>
                  <span className="info-label">Sedi Principali</span>
                  <span className="info-val">Sassoferrato • Ancona • Jesi</span>
                </div>
              </div>

              <div className="info-item">
                <div className="icon-wrapper" aria-hidden="true">
                  <Clock size={20} aria-hidden="true" />
                </div>
                <div>
                  <span className="info-label">Orario di Ricevimento</span>
                  <span className="info-val">Lunedì - Venerdì: 09:00 - 20:00</span>
                </div>
              </div>
            </div>

            <div className="peace-of-mind-box">
              <strong>Perché iniziare con un colloquio?</strong>
              <p>
                Non richiede prescrizioni vincolanti ed è il modo migliore per analizzare le tue necessità specifiche con il giusto tempo e tutta la cura necessaria.
              </p>
            </div>
          </div>

          {/* Colonna Form Zero-Ansia */}
          <div className="form-card card">
            <div className="form-header">
              <h2>Richiedi Informazioni o Prenota</h2>
              <p>Compila i campi qui sotto. Ti risponderò il prima possibile con rispetto e precisione.</p>
            </div>

            <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
              <MatFormField label="Nome e Cognome *" error={nomeError}>
                <MatInput
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  onBlur={() => handleBlur('nome')}
                  placeholder="es. Maria Rossi"
                  autoComplete="name"
                  maxLength={100}
                  aria-required="true"
                  required
                />
              </MatFormField>

              <MatFormField label="Indirizzo Email *" error={emailError}>
                <MatInput
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  onBlur={() => handleBlur('email')}
                  placeholder="es. maria.rossi@email.com"
                  autoComplete="email"
                  maxLength={120}
                  aria-required="true"
                  required
                />
              </MatFormField>

              <MatFormField label="In quale sede preferisci la visita? *">
                <MatSelect
                  value={formData.sede}
                  onChange={(e) => setFormData({ ...formData, sede: e.target.value })}
                  aria-required="true"
                  required
                >
                  <option value="Sassoferrato">Studio di Sassoferrato (Lunedì &amp; Giovedì)</option>
                  <option value="Ancona">Studio di Ancona (Martedì &amp; Venerdì)</option>
                  <option value="Jesi">Studio di Jesi (Mercoledì)</option>
                  <option value="Online / Da concordare">Primo colloquio online / Da concordare</option>
                </MatSelect>
              </MatFormField>

              <div
                role="note"
                style={{
                  padding: '10px 14px',
                  marginBottom: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-primary)',
                  fontSize: '0.85rem',
                  lineHeight: 1.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <strong>Tutela dei dati sanitari (Art. 9 GDPR):</strong> per la tua riservatezza,{' '}
                <strong>non inserire diagnosi, referti medici o dati clinici dettagliati</strong> in questo modulo.
                Indica solo una breve descrizione generale della richiesta (es. età indicativa e ambito).
              </div>

              <MatFormField
                label="Richiesta generale (senza dati clinici dettagliati) *"
                error={messaggioError}
              >
                <MatTextarea
                  rows={4}
                  value={formData.messaggio}
                  onChange={(e) => setFormData({ ...formData, messaggio: e.target.value })}
                  onBlur={() => handleBlur('messaggio')}
                  placeholder="Indica brevemente il motivo del contatto (es. richiesta colloquio conoscitivo per fascia d'età). Eventuali dettagli clinici verranno raccolti in sede di colloquio."
                  maxLength={3000}
                  aria-required="true"
                  required
                />
              </MatFormField>

              {/* Honeypot invisibile anti-bot */}
              <div
                style={{
                  position: 'absolute',
                  left: -9999,
                  opacity: 0,
                  height: 0,
                  width: 0,
                  overflow: 'hidden',
                }}
                aria-hidden="true"
              >
                <label htmlFor="website-hp">Lascia vuoto questo campo</label>
                <input
                  id="website-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />
              </div>

              {/* Consenso Privacy GDPR */}
              <div className="privacy-consent-row">
                <MatCheckbox
                  checked={formData.privacyAccepted}
                  onChange={(e) => {
                    setFormData({ ...formData, privacyAccepted: e.target.checked });
                    handleBlur('privacyAccepted');
                  }}
                  aria-required="true"
                  aria-invalid={Boolean(privacyError)}
                  aria-describedby={privacyError ? 'privacy-error' : undefined}
                >
                  <span className="privacy-label">
                    Dichiaro di aver preso visione dell&apos;
                    <Link
                      to="/privacy-policy"
                      style={{ color: 'var(--accent-primary)', fontWeight: 700, textDecoration: 'underline' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Informativa sulla Privacy (GDPR)
                    </Link>
                    {' '}e acconsento al trattamento dei dati per la gestione della richiesta. *
                  </span>
                </MatCheckbox>
                {privacyError && (
                  <div id="privacy-error" className="privacy-error" role="alert">
                    {privacyError}
                  </div>
                )}
              </div>

              <div className="submit-row">
                <MatButton
                  type="submit"
                  variant="raised"
                  className="submit-terracotta-btn"
                  disabled={isSubmitting}
                >
                  <Send size={18} className="btn-icon" aria-hidden="true" />
                  <span>{isSubmitting ? 'Invio del messaggio...' : 'Invia la Richiesta'}</span>
                </MatButton>
              </div>

              {fallbackMailtoUrl && (
                <div
                  role="alert"
                  style={{
                    marginTop: '14px',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-primary)',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                  }}
                >
                  <p style={{ margin: '0 0 10px 0' }}>
                    Il servizio di invio automatico non è al momento raggiungibile. Puoi inviare la stessa richiesta direttamente dalla tua app email:
                  </p>
                  <MatButton
                    variant="stroked"
                    href={fallbackMailtoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Mail size={16} aria-hidden="true" />
                    <span>Apri nella tua app email</span>
                  </MatButton>
                </div>
              )}

              {/* Micro-nota rassicurante */}
              <div className="privacy-reassurance-note">
                <span className="lock-icon" aria-hidden="true">🔒</span>
                <span>
                  I tuoi dati sono protetti e trattati con la massima riservatezza secondo il GDPR. Riceverai risposta personalmente entro <strong>24-48 ore lavorative</strong>.
                </span>
              </div>
            </form>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
