import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, AlertTriangle } from 'lucide-react';
import { PageHero } from '../../app/components/PageHero';
import { FadeUp } from '../../app/components/FadeUp';

export function PrivacyPage() {
  return (
    <div className="privacy-page" style={{ maxWidth: 900, margin: '0 auto 60px' }}>
      <PageHero
        title="Informativa sulla Privacy (GDPR)"
        subtitle="Informativa sul trattamento dei dati personali ai sensi dell'art. 13 del Regolamento (UE) 2016/679."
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
            e deve essere revisionato e completato da un consulente privacy/legale prima della pubblicazione definitiva.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <ShieldCheck size={22} aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.45rem' }}>1. Titolare del Trattamento</h2>
        </div>
        <p>
          <strong>Dott.ssa Eleonora Mariotti</strong> — Logopedista<br />
          Partita IVA: <strong>02953590425</strong><br />
          Iscrizione Albo Logopedisti: <strong>Ordine TSRM-PSTRP AN-AP-FM-MC n. 336</strong><br />
          Sede legale / fiscale: <strong>Via Ugo La Malfa 1/D — [DA COMPILARE: CAP, Comune e Provincia]</strong><br />
          Sedi operative: Sassoferrato (Via Roma 39) · Ancona (Via Rossa Guido 8) · Jesi (Viale Gallodoro 70/a)<br />
          PEC: <a href="mailto:eleonora.mariotti@pec.tsrm-pstrp.org" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>eleonora.mariotti@pec.tsrm-pstrp.org</a><br />
          Email di contatto: <a href="mailto:mariotti.eleonora14@gmail.com" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>mariotti.eleonora14@gmail.com</a> · Tel: <a href="tel:+393661460520" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>+39 366 146 0520</a>
        </p>

        <h3>2. Tipologie di dati trattati e minimizzazione (Art. 9 GDPR)</h3>
        <p>
          Attraverso il modulo di contatto vengono raccolti esclusivamente i dati anagrafici e di recapito strettamente necessari
          a evadere la richiesta (nome e cognome, indirizzo email, sede preferita e testo libero della richiesta).
          L&apos;utente è invitato a <strong>non inserire dati clinici, diagnosi, referti o informazioni sanitarie dettagliate</strong> nel modulo web;
          eventuali dati particolari relativi alla salute saranno raccolti esclusivamente in sede di colloquio clinico e con separata informativa e consenso sanitario.
        </p>

        <h3>3. Finalità, base giuridica e natura del conferimento</h3>
        <p>
          I dati sono trattati per rispondere alle richieste di informazioni e per fissare un primo colloquio conoscitivo
          (art. 6, par. 1, lett. b del GDPR — misure precontrattuali adottate su richiesta dell&apos;interessato).
          Il conferimento è facoltativo, ma il mancato inserimento dei campi obbligatori o della presa visione dell&apos;informativa impedisce l&apos;invio della richiesta.
        </p>

        <h3>4. Modalità di trattamento, fornitori terzi e trasferimenti</h3>
        <p>
          Il trattamento avviene mediante strumenti informatici con protocolli cifrati (HTTPS/TLS) e misure tecniche adeguate.
          I font tipografici sono ospitati localmente sul server applicativo senza chiamate verso CDN esterne.
          Per l&apos;erogazione del sito e la gestione tecnica delle richieste intervengono esclusivamente i seguenti fornitori (per i quali verificare Nomina a Responsabile ex art. 28 GDPR / DPA ed eventuali clausole di trasferimento extra-UE):
        </p>
        <ul>
          <li><strong>Hosting / Infrastruttura web:</strong> Firebase Hosting (Google) / Vercel Inc. (erogazione del sito statico e routing applicativo).</li>
          <li><strong>Invio notifiche email dal modulo contatti:</strong> Servizio SMTP Gmail / Google Workspace configurato dal Titolare (o invio diretto tramite client email dell&apos;utente in caso di fallback).</li>
          <li><strong>Recensioni Google (recupero lato server):</strong> API Google Places interrogata dal backend/funzione serverless senza esposizione diretta di tracker nel browser dell&apos;utente.</li>
          <li><strong>Mappe interattive (opzionali, solo previo consenso):</strong> OpenStreetMap nella pagina Sedi (maggiori dettagli nella <Link to="/cookie-policy" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>Cookie Policy</Link>).</li>
        </ul>

        <h3>5. Periodo di conservazione</h3>
        <p>
          I dati inviati tramite il modulo di contatto sono conservati per il tempo strettamente necessario a gestire la richiesta
          e comunque non oltre <strong>12 mesi dall&apos;ultimo contatto</strong>, salvo l&apos;instaurazione di un percorso clinico-sanitario
          (soggetto agli obblighi di conservazione previsti dalla normativa sanitaria vigente).
        </p>

        <h3>6. Diritti dell&apos;interessato e reclamo al Garante</h3>
        <p>
          Ai sensi degli artt. 15–22 del GDPR, puoi esercitare in qualsiasi momento i diritti di accesso, rettifica, cancellazione,
          limitazione, opposizione e portabilità scrivendo a{' '}
          <a href="mailto:mariotti.eleonora14@gmail.com" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>mariotti.eleonora14@gmail.com</a>{' '}
          o all&apos;indirizzo PEC <a href="mailto:eleonora.mariotti@pec.tsrm-pstrp.org" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>eleonora.mariotti@pec.tsrm-pstrp.org</a>.
          Hai inoltre il diritto di proporre reclamo all&apos;Autorità Garante per la protezione dei dati personali (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>www.garanteprivacy.it</a>).
        </p>

        <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link to="/contatti" className="mat-mdc-button-base mat-mdc-outlined-button">
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="mdc-button__label">Torna ai Contatti</span>
          </Link>
          <Link to="/cookie-policy" className="mat-mdc-button-base mat-mdc-outlined-button">
            <span className="mdc-button__label">Leggi la Cookie Policy</span>
          </Link>
        </div>
      </FadeUp>
    </div>
  );
}
