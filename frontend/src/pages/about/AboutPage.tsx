import React from 'react';
import {
  Heart,
  CalendarCheck,
  MapPin,
  Download,
  FileText,
  Quote,
} from 'lucide-react';
import { PageHero } from '../../shared/components/PageHero';
import { TrainingShowcase, TrainingCourseItem } from '../../shared/components/TrainingShowcase';
import { FadeUp } from '../../shared/directives/FadeUp';
import { MatButton } from '../../shared/ui/MatButton';
import './AboutPage.scss';

const MANIFESTO_QUOTE =
  'Ogni percorso parte da una valutazione attenta e personalizzata. Il mio obiettivo non è semplicemente intervenire sulla difficoltà, ma valorizzare le potenzialità di ogni individuo, in un clima di fiducia e collaborazione.';

const TRAININGS: TrainingCourseItem[] = [
  // AREA DEL LINGUAGGIO
  { id: 'disordine-fonologico', area: 'linguaggio', date: '10–11 Gennaio 2026', title: 'Il disordine fonologico: gli approcci di intervento', docente: 'Dott.ssa Caterina Apruzzese' },
  { id: 'diagnosi-differenziale', area: 'linguaggio', date: '2025', title: 'La complessità della diagnosi differenziale e specificità di valutazione e trattamento nel disturbo fonetico-fonologico, disprassia verbale e disartria evolutiva', docente: 'Dott.ssa Caterina Apruzzese' },
  { id: 'sibilanti', area: 'linguaggio', title: 'Interdentalizzazione e lateralizzazione dei fonemi sibilanti', docente: 'Dott.ssa Chiara Castellani' },
  { id: 'rotacismo', area: 'linguaggio', title: 'Rotacismo', docente: 'Dott.ssa Chiara Castellani' },
  { id: 'approccio-sillabico', area: 'linguaggio', date: '2023', title: 'Quando qualquadra non cosa: approccio sillabico al disordine fonologico', docente: 'Dott.ssa Lara Abram' },
  { id: 'bambino-ipoacusico', area: 'linguaggio', date: '4–5 Febbraio 2023', title: 'La riabilitazione del bambino ipoacusico', docente: 'Dott.ssa Letizia Guerzoni' },
  { id: 'tratti-motori', area: 'linguaggio', date: '7, 14, 17 Settembre 2021', title: 'Tratti Motori Orali e Verbali', docente: 'Dott.ssa Giulia Tombari' },
  { id: 'autismo-oggi', area: 'linguaggio', date: '27–28 Maggio 2022', title: "Convegno Autismo Oggi: la presa in carico dei disturbi autistici dalla diagnosi precoce all'età adulta" },
  // BALBUZIE
  { id: 'balbuzie-valutazione', area: 'balbuzie', title: 'Valutazione degli aspetti sintomatologici della Balbuzie', docente: 'Dott.ssa Maria Silvia Mazzocchi' },
  { id: 'balbuzie-overt', area: 'balbuzie', title: 'Trattamento degli aspetti Overt della Balbuzie', docente: 'Dott.ssa Maria Silvia Mazzocchi' },
  { id: 'balbuzie-covert', area: 'balbuzie', title: 'Trattamento degli aspetti Covert della Balbuzie', docente: 'Dott.ssa Maria Silvia Mazzocchi' },
  { id: 'terapia-cluttering', area: 'balbuzie', title: 'Terapia del Cluttering', docente: 'Dott.ssa Roberta Perosa' },
  // AREA DEGLI APPRENDIMENTI
  { id: 'arm', area: 'apprendimenti', date: 'Marzo – Aprile 2026', title: 'Metodo ARM (Approccio Ritmico Motorio) — 0° - 1° - 2° Livello', docente: 'Dott. Lorenzo Coccia' },
  { id: 'presa-in-carico-dsa', area: 'apprendimenti', date: '2025', title: 'La presa in carico multidisciplinare della persona con DSA', docente: 'Dott. Cesare Cornoldi e Dott. Carlo Aleci' },
  // AREA MIOFUNZIONALE
  { id: 'master-mof', area: 'miofunzionale', date: '2024–2025', title: 'Master Universitario di I Livello in Motricità Oro-Facciale' },
  { id: 'squilibrio-miofunzionale', area: 'miofunzionale', date: '7–8 Settembre 2024', title: 'Valutazione e terapia dello squilibrio miofunzionale oro-facciale', docente: 'Dott.ssa Claudia Ferreira' },
  { id: 'smile-house', area: 'miofunzionale', date: '4 Novembre 2022', title: 'Convegno Ambulatorio Smile House sulle malformazioni cranio-facciali' },
  // VOCE E REFLUSSO
  { id: 'protocollo-miovocale', area: 'voce', title: 'Protocollo Miovocale', docente: 'Dott.ssa Federica Avolio e Dott.ssa Milena D\'Aniello' },
];

export function AboutPage() {
  return (
    <div className="about-page">
      <PageHero
        title="La Mia Storia Professionale: Chi sono e Come lavoro"
        subtitle="Dalla formazione universitaria con Lode al Master in motricità oro-facciale: il mio percorso di studi e l'aggiornamento continuo per accompagnare bambini, famiglie e adulti."
      />

      {/* ============================================ */}
      {/* 1. BIOGRAFIA DISCORSIVA PERSONALE            */}
      {/* ============================================ */}
      <FadeUp as="section" className="bio-section">
        <div className="bio-image-col">
          <div className="bio-frame">
            <img
              src="/assets/images/ImmagineEle.jpeg"
              alt="Dott.ssa Eleonora Mariotti Logopedista"
              className="profile-img"
            />
            <div className="bio-quote-overlay">
              <Heart size={18} className="quote-icon" />
              <span>La cura comincia sempre dall'ascolto autentico della persona.</span>
            </div>
          </div>

          {/* Azione Download CV */}
          <div className="cv-download-box">
            <a
              href="/assets/cv-eleonora-mariotti.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="download-cv-btn"
              title="Scarica il Curriculum Vitae in formato europeo (PDF)"
            >
              <Download size={17} />
              <span>Scarica il Curriculum Vitae (PDF)</span>
            </a>
          </div>
        </div>

        <div className="bio-text-col reading-prose">
          <h2>Oltre la tecnica: il valore dell'espressione autentica</h2>

          <p>
            Mi chiamo <strong>Eleonora Mariotti</strong> e sono una logopedista che svolge la sua attività nella provincia di Ancona, a <strong>Sassoferrato</strong>, <strong>Ancona</strong> e <strong>Jesi</strong>.
          </p>

          <p>
            La mia passione per la comunicazione e la relazione affonda le radici negli anni del <em>Liceo Classico a indirizzo Scienze Umane "Vittorio Emanuele II"</em> di Jesi, dove ho conseguito il diploma con il massimo dei voti (<strong>100/100</strong>). Una base formativa che ha alimentato la mia passione per l'ascolto e che oggi guida ogni mio intervento clinico.
          </p>

          <p>
            Ho proseguito la mia formazione presso la Facoltà di Medicina e Chirurgia dell'<strong>Università Politecnica delle Marche</strong>, conseguendo nel 2022 la <em>Laurea Triennale delle Professioni Sanitarie in Logopedia</em> con la votazione di <strong>110/110 e LODE</strong>.
          </p>

          <p>
            Spinta dal desiderio di un'alta specializzazione, nel 2025 ho conseguito il <strong>Master Universitario di I Livello in Motricità Oro Facciale: Valutazione e riabilitazione logopedica</strong>, con la votazione di <strong>110/110</strong>.
          </p>

          <p>
            Per offrire alle famiglie un supporto sempre aggiornato, efficace e rispondente ai bisogni di ciascuno, amplio costantemente le mie competenze attraverso percorsi formativi specifici. Tra i vari corsi svolti, ho approfondito la valutazione e il trattamento della balbuzie e ho completato il I e II livello del <strong>Metodo ARM (Approccio Ritmico Motorio)</strong>, uno strumento mirato per l'intervento sui Disturbi Specifici dell'Apprendimento (DSA).
          </p>

          <p>
            La mia attività clinica si rivolge prevalentemente all'<strong>età evolutiva</strong>. Mi occupo di consulenze, valutazioni e riabilitazione del linguaggio, potenziamento degli apprendimenti scolastici e rieducazione delle funzioni orali.
          </p>

          <p>
            Contestualmente, la formazione specialistica in ambito miofunzionale mi permette di estendere la presa in carico anche agli <strong>adulti</strong>, offrendo percorsi mirati per la prevenzione, la valutazione e la riabilitazione delle disfunzioni del distretto oro-bucco-facciale (come deglutizione disfunzionale, respirazione orale e difficoltà masticatorie).
          </p>
        </div>
      </FadeUp>

      {/* ============================================ */}
      {/* 2. MANIFESTO CLINICO (CITAZIONE AUTENTICA)   */}
      {/* ============================================ */}
      <FadeUp as="section" className="manifesto-section">
        <div className="manifesto-card card">
          <div className="manifesto-icon">
            <Quote size={34} />
          </div>
          <blockquote className="manifesto-text">
            « {MANIFESTO_QUOTE} »
          </blockquote>
        </div>
      </FadeUp>

      {/* ============================================ */}
      {/* 4. CORSI DI FORMAZIONE, SEMINARI & ECM       */}
      {/* ============================================ */}
      <FadeUp as="div">
        <TrainingShowcase courses={TRAININGS} cvUrl="/assets/cv-eleonora-mariotti.pdf" />
      </FadeUp>

      {/* ============================================ */}
      {/* 6. CTA FINALE RASSICURANTE                    */}
      {/* ============================================ */}
      <FadeUp as="section" className="about-cta-section">
        <div className="about-cta-card card">
          <h2>Iniziamo un Percorso Sereno Insieme</h2>
          <p>
            Se noti una difficoltà nel linguaggio, nella deglutizione, nella voce o negli apprendimenti scolastici, o se desideri un parere professionale per te o per tuo figlio, contattami con serenità. Saremo felici di valutare insieme la situazione.
          </p>
          <div className="about-cta-actions">
            <MatButton variant="raised" to="/contatti" className="about-btn-cta">
              <CalendarCheck size={18} />
              <span>Contattami o Prenota una Valutazione</span>
            </MatButton>
            <MatButton variant="stroked" to="/sedi" className="about-btn-ghost">
              <MapPin size={18} />
              <span>Visualizza le Sedi sul Territorio</span>
            </MatButton>
            <a
              href="/assets/cv-eleonora-mariotti.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="about-btn-ghost"
            >
              <FileText size={18} />
              <span>Visualizza CV Ufficiale (PDF)</span>
            </a>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
