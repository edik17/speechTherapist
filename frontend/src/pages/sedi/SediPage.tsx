import React from 'react';
import {
  MapPin,
  Clock,
  Calendar,
  Navigation,
  ExternalLink,
  CalendarCheck,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { PageHero } from '../../app/components/PageHero';
import { FacilityIdentityBanner } from '../../app/components/FacilityIdentityBanner';
import { FadeUp } from '../../app/components/FadeUp';
import { MatButton } from '../../app/components/MatButton';
import { OsmMap } from '../../app/components/OsmMap';
import './SediPage.scss';

export interface SedeLocation {
  city: string;
  facility: string;
  facilityName: string;
  facilityType: string;
  accreditation?: string;
  address: string;
  days: string;
  hours: string;
  dayIndices: number[];
  role: string;
  focus?: string;
  desc?: string;
  lat: number;
  lng: number;
  osmUrl: string;
}

const SEDI: SedeLocation[] = [
  {
    city: 'Ancona',
    facility: 'Centro multispecialistico DSA E NON SOLO',
    facilityName: 'DSA E NON SOLO',
    facilityType: 'Centro Multispecialistico',
    accreditation: 'Centro ACCREDITATO DALLA REGIONE MARCHE per la diagnosi e la certificazione dei Disturbi Specifici dell’Apprendimento (DSA) in età evolutiva e adulta.',
    address: 'Via Rossa Guido, 8, 60131 Ancona AN',
    days: 'Martedì & Venerdì',
    hours: '09:00 - 20:00',
    dayIndices: [2, 5],
    role: 'Logopedista in Equipe Multidisciplinare',
    lat: 43.5679,
    lng: 13.5070,
    osmUrl: 'https://www.openstreetmap.org/?mlat=43.5679&mlon=13.5070#map=17/43.5679/13.5070',
  },
  {
    city: 'Jesi',
    facility: 'e-Movere, Centro Pedagogico Ludico Formativo',
    facilityName: 'e-Movere',
    facilityType: 'Centro Pedagogico Ludico Formativo',
    address: 'Viale Gallodoro, 70/a, 60035 Jesi AN',
    days: 'Mercoledì',
    hours: '09:00 - 20:00',
    dayIndices: [3],
    role: 'Logopedista Clinica Referente',
    lat: 43.5182,
    lng: 13.2434,
    osmUrl: 'https://www.openstreetmap.org/?mlat=43.5182&mlon=13.2434#map=17/43.5182/13.2434',
  },
  {
    city: 'Sassoferrato',
    facility: 'Studio a Modo Mio',
    facilityName: 'Studio a Modo Mio',
    facilityType: 'Studio Professionale di Logopedia',
    address: 'Via Roma 39, 60041 Sassoferrato (AN)',
    days: 'Lunedì & Giovedì',
    hours: '09:00 - 20:00',
    dayIndices: [1, 4],
    role: 'Logopedista Titolare del Servizio',
    lat: 43.4262,
    lng: 12.8564,
    osmUrl: 'https://www.openstreetmap.org/?mlat=43.4262&mlon=12.8564#map=17/43.4262/12.8564',
  },
];

const WEEKLY_PLAN = [
  { day: 'Lunedì', city: 'Sassoferrato', studio: 'Studio a Modo Mio', hours: '09:00 - 20:00', dayIndex: 1 },
  { day: 'Martedì', city: 'Ancona', studio: 'DSA E NON SOLO', hours: '09:00 - 20:00', dayIndex: 2 },
  { day: 'Mercoledì', city: 'Jesi', studio: 'e-Movere', hours: '09:00 - 20:00', dayIndex: 3 },
  { day: 'Giovedì', city: 'Sassoferrato', studio: 'Studio a Modo Mio', hours: '09:00 - 20:00', dayIndex: 4 },
  { day: 'Venerdì', city: 'Ancona', studio: 'DSA E NON SOLO', hours: '09:00 - 20:00', dayIndex: 5 },
];

export function SediPage() {
  const todayDayIndex = new Date().getDay();

  return (
    <div className="sedi-page-container">
      {/* ============================================ */}
      {/* 1. HERO DELLA PAGINA SEDI                    */}
      {/* ============================================ */}
      <PageHero
        title="Le Mie Sedi sul Territorio"
        subtitle="Ricevo su appuntamento ad Ancona, Jesi e Sassoferrato in strutture accoglienti e pensate per il benessere di ogni persona."
      />

      {/* Trust bar */}
      <FadeUp className="sedi-trust-bar card">
        <div className="trust-col">
          <Building2 size={20} className="trust-icon" aria-hidden="true" />
          <div>
            <strong>3 Strutture Dedicate</strong>
            <span>Ancona, Jesi e Sassoferrato</span>
          </div>
        </div>
        <div className="trust-col">
          <Calendar size={20} className="trust-icon" aria-hidden="true" />
          <div>
            <strong>Ricevimento Programmato</strong>
            <span>Dal lunedì al venerdì su appuntamento</span>
          </div>
        </div>
      </FadeUp>

      {/* ============================================ */}
      {/* 2. LE 3 SCHEDE SEDE CON MAPPE GOOGLE         */}
      {/* ============================================ */}
      <section className="sedi-list-section editorial-section">
        <div className="sedi-grid">
          {SEDI.map((sede) => (
            <FadeUp as="article" key={sede.city} className="sede-card card">
              <div className="sede-card-top">
                <div className="city-pill">
                  <MapPin size={16} aria-hidden="true" />
                  <span>{sede.city}</span>
                </div>
              </div>

              <FacilityIdentityBanner
                facilityType={sede.facilityType}
                facilityName={sede.facilityName}
                address={sede.address}
                accreditation={sede.accreditation}
              />

              <div className="schedule-meta-box">
                <div className="schedule-row">
                  <Calendar size={15} aria-hidden="true" />
                  <span><strong>{sede.dayIndices?.length === 1 ? 'Giorno:' : 'Giorni:'}</strong> {sede.days}</span>
                </div>
                <div className="schedule-row">
                  <Clock size={15} aria-hidden="true" />
                  <span><strong>Orario:</strong> {sede.hours} (su appuntamento)</span>
                </div>
              </div>

              {/* Mappa OpenStreetMap Interattiva (Leaflet) */}
              <div className="sede-map-wrapper">
                <OsmMap
                  lat={sede.lat}
                  lng={sede.lng}
                  title={`${sede.city} — ${sede.facilityName}`}
                  address={sede.address}
                />
              </div>

              <div className="sede-card-actions">
                <a
                  href={sede.osmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-directions"
                  title={`Apri ${sede.facility} su OpenStreetMap`}
                >
                  <Navigation size={15} aria-hidden="true" />
                  <span>Apri su OpenStreetMap</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>

                <MatButton
                  variant="raised"
                  to={`/contatti?sede=${encodeURIComponent(sede.city)}`}
                  className="btn-book-here"
                >
                  <CalendarCheck size={15} aria-hidden="true" />
                  <span>Prenota a {sede.city}</span>
                </MatButton>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ============================================ */}
      {/* 4. CALENDARIO SETTIMANALE DI PRESENZA        */}
      {/* ============================================ */}
      <FadeUp as="section" className="weekly-calendar-section card">
        <div className="calendar-header">
          <div className="icon-wrap" aria-hidden="true">
            <Calendar size={22} />
          </div>
          <div>
            <h2>Quadro Settimanale di Presenza</h2>
            <p>La pianificazione delle giornate nei rispettivi studi professionali:</p>
          </div>
        </div>

        <div className="calendar-days-grid">
          {WEEKLY_PLAN.map((plan) => {
            const isToday = plan.dayIndex === todayDayIndex;
            return (
              <div
                key={plan.day}
                className={`calendar-day-card ${isToday ? 'is-today' : ''}`}
              >
                {isToday && (
                  <span className="today-badge">
                    <span aria-hidden="true">📍 </span>OGGI IN SEDE
                  </span>
                )}
                <div className="day-name">{plan.day}</div>
                <strong className="day-city">{plan.city}</strong>
                <span className="day-studio">
                  <Building2 size={13} aria-hidden="true" />
                  <span>{plan.studio}</span>
                </span>
                <div className="day-hours">
                  <Clock size={13} aria-hidden="true" />
                  <span>{plan.hours}</span>
                </div>
              </div>
            );
          })}
        </div>
      </FadeUp>

      {/* ============================================ */}
      {/* 4. CTA FINALE                                */}
      {/* ============================================ */}
      <FadeUp as="section" className="sedi-cta-section">
        <div className="sedi-cta-card card">
          <h2>Hai individuato la sede più comoda per te?</h2>
          <p>
            Puoi contattarmi telefonicamente, inviarmi un messaggio WhatsApp o compilare il modulo per fissare il tuo primo colloquio conoscitivo nella sede prescelta.
          </p>
          <div className="cta-actions">
            <MatButton variant="raised" to="/contatti" className="btn-primary-cta">
              <CalendarCheck size={18} aria-hidden="true" />
              <span>Contattami o Prenota un Colloquio</span>
            </MatButton>
            <MatButton variant="stroked" to="/chi-sono" className="btn-secondary-ghost">
              <span>Scopri il mio percorso professionale</span>
              <ArrowRight size={16} aria-hidden="true" />
            </MatButton>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
