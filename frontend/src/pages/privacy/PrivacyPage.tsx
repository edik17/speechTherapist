import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { PageHero } from '../../app/components/PageHero';
import { FadeUp } from '../../app/components/FadeUp';

export function PrivacyPage() {
  return (
    <div className="privacy-page" style={{ maxWidth: 900, margin: '0 auto 60px' }}>
      <PageHero
        title="Informativa sulla Privacy (GDPR)"
        subtitle="Trattamento dei dati personali ai sensi dell'art. 13 del Regolamento UE 2016/679."
      />

      <FadeUp as="section" className="card reading-prose" style={{ maxWidth: 900, marginTop: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <ShieldCheck size={22} color="#2D5A4C" />
          <h2 style={{ margin: 0, fontSize: '1.45rem' }}>Titolare del Trattamento</h2>
        </div>
        <p>
          <strong>Dott.ssa Eleonora Mariotti</strong> — Logopedista (P.IVA 02062460429)<br />
          Iscritta all’Albo TSRM-PSTRP AN-AP-FM-MC n. 415<br />
          Email di contatto: <a href="mailto:mariotti.eleonora14@gmail.com" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>mariotti.eleonora14@gmail.com</a> · Tel: <a href="tel:+393661460520" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>+39 366 146 0520</a>
        </p>

        <h3>Finalità e base giuridica</h3>
        <p>
          I dati personali inseriti nel modulo di contatto (nome, indirizzo email, sede preferita ed eventuale messaggio) vengono trattati esclusivamente per rispondere alle richieste di informazioni o fissare un primo colloquio conoscitivo (art. 6, par. 1, lett. b e consenso dell’interessato).
        </p>

        <h3>Conservazione e sicurezza</h3>
        <p>
          I dati non vengono ceduti a terzi per finalità commerciali né utilizzati per profilazione. Vengono conservati per il tempo strettamente necessario alla gestione della richiesta di contatto e in conformità agli obblighi sanitari e deontologici vigenti.
        </p>

        <h3>Diritti dell’interessato</h3>
        <p>
          Ai sensi degli artt. 15–22 del GDPR, puoi richiedere in qualsiasi momento l’accesso, la rettifica, la cancellazione o la limitazione del trattamento dei tuoi dati scrivendo a{' '}
          <a href="mailto:mariotti.eleonora14@gmail.com" style={{ color: 'inherit', textDecoration: 'underline', fontWeight: 600 }}>mariotti.eleonora14@gmail.com</a>.
        </p>

        <div style={{ marginTop: 24 }}>
          <Link to="/contatti" className="mat-mdc-button-base mat-mdc-outlined-button">
            <ArrowLeft size={16} />
            <span className="mdc-button__label">Torna ai Contatti</span>
          </Link>
        </div>
      </FadeUp>
    </div>
  );
}
