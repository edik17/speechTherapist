import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  Presentation,
} from 'lucide-react';
import { FadeUp } from '../../app/components/FadeUp';
import { StudioPhotoShowcase, StudioPhotoItem } from '../../app/components/StudioPhotoShowcase';
import { ThesisBookReader } from '../../app/components/ThesisBookReader';
import { MatButton } from '../../app/components/MatButton';
import { blogService } from '../../core/services/blog.service';
import { Article, ArticleCategory } from '../../core/models/article.model';
import './BlogPage.scss';

const THESIS_SHOWCASE_PHOTOS: StudioPhotoItem[] = [
  {
    src: '/assets/images/foto-eleonora-doc1.png',
    alt: 'Dott.ssa Eleonora Mariotti - Ricerca clinica e potenziamento logopedico',
    title: 'Strumenti & Protocolli Validati',
    description:
      'Tradurre i dati della ricerca clinica in attività mirate e motivanti per il potenziamento linguistico, fono-articolatorio e degli apprendimenti.',
  },
  {
    src: '/assets/images/foto-eleonora-doc2.png',
    alt: 'Dott.ssa Eleonora Mariotti nel suo studio di logopedia',
    title: 'Qualità della Vita & Alleanza Terapeutica',
    description:
      "Al centro dei lavori di tesi c'è la persona nella sua globalità: l'accoglienza empatica in studio sostiene la motivazione del paziente e la serenità genitoriale.",
  },
];

export function BlogPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [currentArticle, setCurrentArticle] = useState<Article | undefined>(undefined);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ArticleCategory>('Tesi Accademica');
  const [activeSlide, setActiveSlide] = useState(1);

  useEffect(() => {
    const list = blogService.getArticlesSync();
    setArticles(list);
    setFilteredArticles(list.filter((a) => a.category === 'Tesi Accademica'));
  }, []);

  useEffect(() => {
    if (slug) {
      const art = blogService.getArticleBySlugSync(slug);
      setCurrentArticle(art);
      setActiveSlide(1);
    } else {
      setCurrentArticle(undefined);
    }
  }, [slug]);

  const setCategory = (cat: 'ALL' | ArticleCategory) => {
    setSelectedCategory(cat);
    if (cat === 'ALL') {
      setFilteredArticles(articles);
    } else {
      setFilteredArticles(articles.filter((a) => a.category === cat));
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  const handlePrevSlide = (total: number) => {
    setActiveSlide((prev) => (prev > 1 ? prev - 1 : total));
  };

  const handleNextSlide = (total: number) => {
    setActiveSlide((prev) => (prev < total ? prev + 1 : 1));
  };

  const getBadgeClass = (category: ArticleCategory): string => {
    switch (category) {
      case 'Tesi Accademica':
        return 'badge-thesis';
      case 'Evidenza Scientifica':
        return 'badge-evidence';
      case 'Riflessioni':
        return 'badge-reflection';
      default:
        return 'badge-evidence';
    }
  };

  if (currentArticle) {
    return (
      <FadeUp as="article" className="article-detail-view">
        <nav className="back-nav" aria-label="Torna a Le mie tesi">
          <Link to="/blog" className="back-link">
            <ArrowLeft size={18} />
            <span>Tutte le tesi &amp; approfondimenti</span>
          </Link>
        </nav>

        <div className="article-header">
          <div className="category-meta">
            <span className={getBadgeClass(currentArticle.category)}>
              {currentArticle.category}
            </span>
            <span className="meta-item">
              <Clock size={14} />
              {currentArticle.readTime}
            </span>
            <span className="meta-item">
              <Calendar size={14} />
              {currentArticle.publishedAt}
            </span>
          </div>

          <h1 className="article-title">{currentArticle.title}</h1>
          {currentArticle.subtitle && (
            <p className="article-lead">{currentArticle.subtitle}</p>
          )}

          <div className="author-byline">
            <div className="author-avatar-badge">EM</div>
            <div className="author-text">
              <strong>{currentArticle.author}</strong>
              <span>{currentArticle.authorRole}</span>
            </div>
          </div>
        </div>

        {/* LIBRO INTERATTIVO SFOGLIABILE IN 3D */}
        <ThesisBookReader
          title={currentArticle.title}
          subtitle={currentArticle.subtitle}
          badge={currentArticle.publishedAt}
          author={currentArticle.author}
          authorRole={currentArticle.authorRole}
          htmlContent={currentArticle.content}
        />

        {/* SLIDE DELLA DISCUSSIONE ASSOCIATE ALL'INTRODUZIONE */}
        {currentArticle.slidesFolder && currentArticle.slidesCount && (
          <div className="slides-presentation-card card" aria-label="Slide della Discussione di Tesi">
            <div className="slides-card-header">
              <div className="slides-icon-wrap">
                <Presentation size={24} />
              </div>
              <div>
                <h2>Slide Ufficiali della Discussione di Tesi</h2>
                <p>Sfoglia la presentazione proiettata in sede di commissione accademica o scarica il file completo.</p>
              </div>
            </div>

            {/* Interactive Slide Viewer */}
            <div className="slide-viewer-box">
              <div className="slide-image-wrapper">
                <img
                  src={`${currentArticle.slidesFolder}/slide-${activeSlide}.jpg`}
                  alt={`Diapositiva ${activeSlide} di ${currentArticle.slidesCount} - ${currentArticle.title}`}
                  className="slide-active-img"
                  loading="eager"
                />

                <button
                  type="button"
                  className="slide-nav-btn prev-btn"
                  onClick={() => handlePrevSlide(currentArticle.slidesCount!)}
                  aria-label="Diapositiva precedente"
                  title="Diapositiva precedente"
                >
                  <ChevronLeft size={24} />
                </button>

                <button
                  type="button"
                  className="slide-nav-btn next-btn"
                  onClick={() => handleNextSlide(currentArticle.slidesCount!)}
                  aria-label="Diapositiva successiva"
                  title="Diapositiva successiva"
                >
                  <ChevronRight size={24} />
                </button>

                <div className="slide-counter-badge">
                  Slide {activeSlide} di {currentArticle.slidesCount}
                </div>
              </div>

              {/* Slide Dots Pagination */}
              <div className="slide-dots-pagination">
                {Array.from({ length: currentArticle.slidesCount }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`slide-dot ${activeSlide === num ? 'active' : ''}`}
                    onClick={() => setActiveSlide(num)}
                    aria-label={`Vai alla slide ${num}`}
                    title={`Slide ${num}`}
                  />
                ))}
              </div>
            </div>

            {/* Azioni Download e Visualizzazione */}
            <div className="slides-actions-row">
              {currentArticle.slidesPdfUrl && (
                <a
                  href={currentArticle.slidesPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-slide-action btn-pdf"
                >
                  <Eye size={16} />
                  <span>Visualizza Presentazione Completa (PDF)</span>
                </a>
              )}

              {currentArticle.slidesDownloadUrl && (
                <a
                  href={currentArticle.slidesDownloadUrl}
                  download
                  className="btn-slide-action btn-pptx"
                >
                  <Download size={16} />
                  <span>Scarica File Presentazione (.pptx)</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* TAGS DELL'ARTICOLO */}
        <div className="article-footer">
          <div className="article-tags">
            {currentArticle.tags.map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
              </span>
            ))}
          </div>

          {/* BOX CTA CONCLUSIVO */}
          <div className="article-cta-box card">
            <div className="cta-inner">
              <div className="cta-icon-wrap">
                <BookOpen size={28} />
              </div>
              <div>
                <h3>Hai una domanda su questo argomento?</h3>
                <p>
                  Ogni persona e situazione è differente. Se desideri chiarimenti per te o per tuo figlio, contattami con serenità.
                </p>
              </div>
            </div>
            <div className="cta-btn-wrap">
              <MatButton variant="raised" to="/contatti" className="article-consult-btn">
                <span>Richiedi un Colloquio</span>
                <ArrowRight size={16} />
              </MatButton>
            </div>
          </div>
        </div>
      </FadeUp>
    );
  }

  return (
    <section className="blog-magazine-container">
      <FadeUp as="header" className="magazine-hero">
        <h1>Le Mie Tesi &amp; Ricerca Clinica</h1>
        <p className="magazine-subtitle">
          Dalla teoria alla pratica clinica: i lavori di tesi sperimentale, gli studi sulla qualità della vita e la ricerca sul benessere genitoriale.
        </p>

        {/* FILTRI PER CATEGORIA */}
        <div className="category-filters" role="tablist" aria-label="Filtra per categoria">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'Tesi Accademica'}
            className={`filter-tab thesis-tab ${
              selectedCategory === 'Tesi Accademica' ? 'active' : ''
            }`}
            onClick={() => setCategory('Tesi Accademica')}
          >
            Le Mie Tesi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'ALL'}
            className={`filter-tab ${selectedCategory === 'ALL' ? 'active' : ''}`}
            onClick={() => setCategory('ALL')}
          >
            Tutti i contenuti
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'Evidenza Scientifica'}
            className={`filter-tab evidence-tab ${
              selectedCategory === 'Evidenza Scientifica' ? 'active' : ''
            }`}
            onClick={() => setCategory('Evidenza Scientifica')}
          >
            Evidenza Scientifica
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'Riflessioni'}
            className={`filter-tab reflection-tab ${
              selectedCategory === 'Riflessioni' ? 'active' : ''
            }`}
            onClick={() => setCategory('Riflessioni')}
          >
            Riflessioni Cliniche
          </button>
        </div>
      </FadeUp>

      {/* GRIGLIA ARTICOLI MAGAZINE */}
      <div className="articles-grid">
        {filteredArticles.map((art) => (
          <FadeUp as="article" key={art.id} className="article-card card">
            <div className="card-meta">
              <span className={getBadgeClass(art.category)}>{art.category}</span>
              <span className="read-time-pill">
                <Clock size={14} aria-hidden="true" />
                {art.readTime}
              </span>
            </div>

            <h2 className="card-title">
              <Link to={`/blog/${art.slug}`}>{art.title}</Link>
            </h2>

            <div className="card-badges">
              <div className="card-book-badge" aria-hidden="true">
                <span className="mini-book-3d">
                  <span className="mini-book-cover-back" />
                  <span className="mini-book-pages" />
                  <span className="mini-book-cover-front" />
                </span>
                <span>Edizione Libro 3D</span>
              </div>

              {art.slidesCount && (
                <div className="card-slides-badge">
                  <Presentation size={14} aria-hidden="true" />
                  <span>Include Slide ({art.slidesCount} slide)</span>
                </div>
              )}
            </div>

            <p className="card-excerpt">{art.excerpt}</p>

            <div className="card-footer">
              <div className="date-author">
                <span className="publish-date">{art.publishedAt}</span>
              </div>
              <Link
                to={`/blog/${art.slug}`}
                className="read-more-link"
                aria-label={`Sfoglia l'articolo: ${art.title}`}
              >
                <span>{art.slidesCount ? 'Sfoglia il Libro & Slide' : 'Sfoglia il Libro'}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </FadeUp>
        ))}
      </div>

      {/* DALLA RICERCA ALLA PRATICA CLINICA: LE FOTO IN STUDIO */}
      <StudioPhotoShowcase
        title="L'Evidenza Scientifica Applicata in Studio"
        description="Ogni progetto di ricerca accademica prende vita nel lavoro quotidiano in studio: dalla valutazione standardizzata alla costruzione di materiali riabilitativi personalizzati per bambini, famiglie e adulti."
        photos={THESIS_SHOWCASE_PHOTOS}
      />
    </section>
  );
}
