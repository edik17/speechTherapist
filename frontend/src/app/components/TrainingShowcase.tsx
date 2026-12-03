import React, { useMemo, useState } from 'react';
import { Calendar, FileText } from 'lucide-react';
import './TrainingShowcase.scss';

export type TrainingArea =
  | 'linguaggio'
  | 'balbuzie'
  | 'apprendimenti'
  | 'miofunzionale'
  | 'voce';

export type TrainingFilterValue = 'all' | TrainingArea;

export interface TrainingCourseItem {
  id: string;
  title: string;
  docente?: string;
  date?: string;
  area: TrainingArea;
}

export interface TrainingShowcaseProps {
  courses: TrainingCourseItem[];
  cvUrl?: string;
}

interface FilterOption {
  value: TrainingFilterValue;
  label: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'all', label: 'Tutti i corsi' },
  { value: 'linguaggio', label: 'Area del Linguaggio' },
  { value: 'balbuzie', label: 'Balbuzie' },
  { value: 'apprendimenti', label: 'Area degli Apprendimenti' },
  { value: 'miofunzionale', label: 'Area Miofunzionale' },
  { value: 'voce', label: 'Voce e Reflusso' },
];

/**
 * Sezione Liquid Glass dedicata ai corsi di formazione e aggiornamento continuo,
 * con filtri per le aree del documento ufficiale e card pulite (solo titolo e docente).
 */
export function TrainingShowcase({ courses, cvUrl }: TrainingShowcaseProps) {
  const [selectedFilter, setSelectedFilter] = useState<TrainingFilterValue>('all');

  const categoryCounts = useMemo(() => {
    const counts: Record<TrainingFilterValue, number> = {
      all: courses.length,
      linguaggio: 0,
      balbuzie: 0,
      apprendimenti: 0,
      miofunzionale: 0,
      voce: 0,
    };
    courses.forEach((course) => {
      counts[course.area] += 1;
    });
    return counts;
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (selectedFilter === 'all') return courses;
    return courses.filter((course) => course.area === selectedFilter);
  }, [courses, selectedFilter]);

  return (
    <section
      className="training-showcase-section editorial-section"
      aria-labelledby="training-showcase-heading"
    >
      <div className="section-intro">
        <h2 id="training-showcase-heading">
          Corsi di Formazione, Seminari &amp; Aggiornamento Continuo
        </h2>

        <p className="section-intro-sub">
          Seminari ECM, convegni specialistici e corsi di perfezionamento clinico per
          offrire protocolli aggiornati ed efficaci in età evolutiva e adulta.
        </p>

        {cvUrl && (
          <div className="training-cv-inline">
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="training-cv-link"
              title="Apri il Curriculum Vitae completo in formato PDF"
            >
              <FileText size={16} />
              <span>Consulta anche il CV Ufficiale (PDF)</span>
            </a>
          </div>
        )}
      </div>

      {/* Barra filtri Liquid Glass per area clinica */}
      <div
        className="training-filter-bar"
        role="tablist"
        aria-label="Filtra i corsi per area clinica"
      >
        {FILTER_OPTIONS.map((opt) => {
          const isActive = selectedFilter === opt.value;
          const count = categoryCounts[opt.value];
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`training-filter-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter(opt.value)}
            >
              <span>
                {opt.value === 'all' ? `${opt.label} (${count})` : opt.label}
              </span>
              {opt.value !== 'all' && <span className="pill-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Griglia corsi (anno, titolo e docente, senza tag né descrizioni) */}
      <div className="training-showcase-grid">
        {filteredCourses.map((course) => (
          <article
            key={course.id}
            className={`training-showcase-card category-${course.area}`}
          >
            {course.date && (
              <div className="card-top-meta">
                <span className="date-badge has-date">
                  <Calendar size={13} />
                  <span>{course.date}</span>
                </span>
              </div>
            )}
            <h3 className="course-title">{course.title}</h3>
            {course.docente && (
              <span className="course-docente">{course.docente}</span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
