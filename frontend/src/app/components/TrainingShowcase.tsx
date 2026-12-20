import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Activity,
  AudioWaveform,
  BookOpen,
  Calendar,
  FileText,
  MessageCircle,
  Mic,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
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

const AREA_META: Record<TrainingArea, { label: string; Icon: LucideIcon }> = {
  linguaggio: { label: 'Linguaggio', Icon: MessageCircle },
  balbuzie: { label: 'Balbuzie', Icon: AudioWaveform },
  apprendimenti: { label: 'Apprendimenti', Icon: BookOpen },
  miofunzionale: { label: 'Miofunzionale', Icon: Activity },
  voce: { label: 'Voce e Reflusso', Icon: Mic },
};

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.85,
};

/**
 * Sezione Liquid Glass dedicata ai corsi di formazione e aggiornamento continuo,
 * potenziata con Framer Motion per transizioni fluide nei filtri e micro-interazioni
 * sulle card.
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
    <MotionConfig reducedMotion="user">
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
              <motion.a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="training-cv-link"
                title="Apri il Curriculum Vitae completo in formato PDF"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING_TRANSITION}
              >
                <FileText size={16} aria-hidden="true" />
                <span>Consulta anche il CV Ufficiale (PDF)</span>
              </motion.a>
            </div>
          )}
        </div>

        {/* Barra filtri Liquid Glass con indicatore attivo animato (layoutId) */}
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
                {isActive && (
                  <motion.span
                    layoutId="trainingActiveFilterPill"
                    className="pill-active-bg"
                    transition={SPRING_TRANSITION}
                    aria-hidden="true"
                  />
                )}
                <span className="pill-label">
                  {opt.value === 'all' ? `${opt.label} (${count})` : opt.label}
                </span>
                {opt.value !== 'all' && <span className="pill-count">{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Griglia corsi animata con AnimatePresence + layout */}
        <motion.div layout className="training-showcase-grid">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredCourses.map((course, index) => {
              const { label: areaLabel, Icon: AreaIcon } = AREA_META[course.area];
              return (
                <motion.article
                  key={course.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.16 } }}
                  transition={{
                    ...SPRING_TRANSITION,
                    delay: Math.min(index * 0.03, 0.2),
                  }}
                  whileHover={{ y: -5, transition: { type: 'spring', stiffness: 420, damping: 24 } }}
                  whileTap={{ scale: 0.99 }}
                  className={`training-showcase-card category-${course.area}`}
                >
                  <div className="card-top-meta">
                    <span className="category-chip">
                      <AreaIcon size={14} aria-hidden={true} />
                      <span>{areaLabel}</span>
                    </span>
                    {course.date && (
                      <span className="date-badge has-date">
                        <Calendar size={12} aria-hidden="true" />
                        <span>{course.date}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="course-title">{course.title}</h3>

                  {course.docente && (
                    <div className="card-footer-meta">
                      <UserCheck size={14} aria-hidden="true" />
                      <span className="course-docente">{course.docente}</span>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
