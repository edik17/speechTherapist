import React from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ArrowLeft, AlertTriangle } from 'lucide-react';
import { PageHero } from '../../app/components/PageHero';
import { FadeUp } from '../../app/components/FadeUp';
import { openConsentPreferences } from '../../core/services/consent.service';

export function CookiePage() {
  return (
    <div className="cookie-page" style={{ maxWidth: 900, margin: '0 auto 60px' }}>
      <PageHero
        title="Cookie Policy"
        subtitle="Informazioni sull'uso di cookie, archiviazione locale e servizi di terze parti ai sensi delle Linee Guida del Garante Privacy."
      />

      <FadeUp as="section" className="card reading-prose" style={{ maxWidth: 900, marginTop: 28 }}>
        <div
          role="note"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-primary)',
            marginBottom: 20,
            fontSize: '0.88rem',
          }}
        >
          <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Nota operativa:</strong> questo documento costituisce una bozza tecnica strutturale
            e deve essere revisionato da un consulente privacy/legale prima della pubblicazione definitiva.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <Cookie size={22} aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.45rem' }}>1. Nessun cookie di profilazione o analytics</h2>
        </div>
        <p>
          Questo sito web non utilizza cookie di profilazione, né cookie o script di analisi statistica/marketing
          (es. Google Analytics, Meta Pixel o strumenti equivalenti). I caratteri tipografici sono ospitati localmente
          sul sito e non effettuano connessioni verso server di terze parti.
        </p>

        <h3>2. Preferenze tecniche strettamente necessarie (senza consenso)</h3>
        <p>
          Per garantire il corretto funzionamento dell&apos;interfaccia vengono salvate esclusivamente nel{' '}
          <code>localStorage</code> del browser le seguenti preferenze tecniche prive di dati personali:
        </p>
        <ul>
          <li><code>theme</code>: memorizza la preferenza di tema chiaro o scuro scelta dall&apos;utente.</li>
          <li><code>cookie_consent_v1</code>: memorizza la scelta espressa nel banner di consenso (accettazione o rifiuto dei servizi opzionali).</li>
        </ul>

        <h3>3. Servizi di terze parti soggetti a consenso preventivo</h3>
        <p>
          Nella pagina <strong>Le Mie Sedi</strong> è presente un&apos;integrazione opzionale delle mappe interattive
          fornite da <strong>OpenStreetMap</strong> (<code>tile.openstreetmap.org</code>).
          Il caricamento delle mappe è <strong>bloccato preventivamente</strong> per impostazione predefinita:
          senza il tuo consenso esplicito, nessuna richiesta viene inviata ai server di OpenStreetMap e il tuo
          indirizzo IP non viene trasmesso.
        </p>
        <p>
          Se acconsenti, le richieste dei riquadri mappa trasmettono l&apos;indirizzo IP e i dati tecnici del browser
          ai server di OpenStreetMap Foundation (maggiori informazioni nella{' '}
          <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
            Privacy Policy di OpenStreetMap
          </a>).
        </p>

        <h3>4. Gestione e revoca del consenso</h3>
        <p>
          Puoi modificare o revocare in qualsiasi momento la tua scelta cliccando sul pulsante qui sotto
          oppure sul collegamento <strong>&ldquo;Preferenze Cookie&rdquo;</strong> presente nel footer di ogni pagina.
        </p>

        <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button
            type="button"
            className="mat-mdc-button-base mat-mdc-raised-button"
            onClick={openConsentPreferences}
          >
            <span className="mdc-button__label">Modifica Preferenze Cookie</span>
          </button>
          <Link to="/privacy-policy" className="mat-mdc-button-base mat-mdc-outlined-button">
            <span className="mdc-button__label">Informativa Privacy</span>
          </Link>
          <Link to="/" className="mat-mdc-button-base mat-mdc-outlined-button">
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="mdc-button__label">Torna alla Home</span>
          </Link>
        </div>
      </FadeUp>
    </div>
  );
}
