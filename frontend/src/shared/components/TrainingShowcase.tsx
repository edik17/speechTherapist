import React from 'react';
import { FileText } from 'lucide-react';
import './TrainingShowcase.scss';

export type TrainingArea =
  | 'linguaggio'
  | 'balbuzie'
  | 'apprendimenti'
  | 'miofunzionale'
  | 'voce';

export interface TrainingCourseItem {
  id: string;
  title: string;
  docente?: string;
  area: TrainingArea;
}

export interface TrainingShowcaseProps {
  courses: TrainingCourseItem[];
  cvUrl?: string;
}

const AREAS: { value: TrainingArea; label: string }[] = [
  { value: 'linguaggio', label: 'Area del Linguaggio' },
  { value: 'balbuzie', label: 'Balbuzie' },
  { value: 'apprendimenti', label: 'Area degli Apprendimenti' },
  { value: 'miofunzionale', label: 'Area Miofunzionale' },
  { value: 'voce', label: 'Voce e Reflusso' },
];

/**
 * Elenco dei corsi di formazione divisi per area, come da testi ufficiali:
 * solo titolo del corso e docente.
 */
export function TrainingShowcase({ courses, cvUrl }: TrainingShowcaseProps) {
  return (
    <section
      className="training-showcase-section editorial-section"
      aria-labelledby="training-showcase-heading"
    >
      <div className="section-intro">
        <h2 id="training-showcase-heading">Formazione</h2>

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

      <div className="training-areas">
        {AREAS.map((area) => {
          const items = courses.filter((course) => course.area === area.value);
          if (items.length === 0) return null;
          return (
            <div key={area.value} className="training-area">
              <h3 className="training-area-title">{area.label}</h3>
              <ul className="training-list">
                {items.map((course) => (
                  <li key={course.id} className="training-item">
                    <span className="course-title">{course.title}</span>
                    {course.docente && (
                      <span className="course-docente">{course.docente}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
