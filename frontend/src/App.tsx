import React, { useState, useEffect, useRef, Suspense } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { Sun, Moon, CalendarCheck } from 'lucide-react';
import { MatSnackBarContainer } from './app/components/MatSnackBar';
import { SeasonalOverlay, SeasonType } from './app/components/SeasonalOverlay';
import { SeasonalControl } from './app/components/SeasonalControl';
import { CookieConsentBanner } from './app/components/CookieConsentBanner';
import { openConsentPreferences } from './core/services/consent.service';
import './App.scss';

// Scroll to top and title update on navigation
export function ScrollToTopAndTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Route title update
    if (pathname === '/') {
      document.title = 'Home – Logopedista';
    } else if (pathname === '/chi-sono') {
      document.title = 'Chi sono – Logopedista';
    } else if (pathname === '/servizi') {
      document.title = 'Servizi – Logopedia';
    } else if (pathname === '/sedi') {
      document.title = 'Le Mie Sedi – Logopedista Ancona, Jesi, Sassoferrato';
    } else if (pathname === '/contatti') {
      document.title = 'Contatti & Prenotazioni – Logopedista';
    } else if (pathname === '/faq') {
      document.title = 'FAQ – Logopedia';
    } else if (pathname.startsWith('/blog/')) {
      document.title = 'Tesi & Approfondimento – Logopedista';
    } else if (pathname === '/blog') {
      document.title = 'Le mie tesi – Logopedista';
    } else if (pathname === '/privacy-policy' || pathname === '/privacy') {
      document.title = 'Privacy Policy – Dott.ssa Eleonora Mariotti';
    } else if (pathname === '/cookie-policy') {
      document.title = 'Cookie Policy – Dott.ssa Eleonora Mariotti';
    } else if (pathname === '/testimonianze') {
      document.title = 'Cosa dicono di me – Logopedista';
    } else {
      document.title = 'Dott.ssa Eleonora Mariotti – Logopedista';
    }
  }, [pathname]);

  return null;
}

export default function App() {
  const [open, setOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark-mode')
      : true
  );
  const [season, setSeason] = useState<SeasonType>('off');
  const hamburgerBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const year = new Date().getFullYear();

  const handleSeasonChange = (nextSeason: SeasonType) => {
    setSeason(nextSeason);
  };

  useEffect(() => {
    if (!open) return;

    const firstLink = mobileMenuRef.current?.querySelector<HTMLElement>('a, button');
    firstLink?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        hamburgerBtnRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const syncTheme = () => {
      const savedTheme = localStorage.getItem('theme');
      const scheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light dark';
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', scheme);

      const resolvedDark =
        savedTheme === 'dark' || (savedTheme !== 'light' && mediaQuery.matches);
      setIsDarkMode(resolvedDark);
      document.body.classList.toggle('dark-mode', resolvedDark);
      document.documentElement.classList.toggle('dark-mode', resolvedDark);
    };

    syncTheme();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'theme' || event.key === null) {
        syncTheme();
      }
    };

    const handleSystemChange = () => {
      if (!localStorage.getItem('theme')) {
        syncTheme();
      }
    };

    window.addEventListener('storage', handleStorage);
    mediaQuery.addEventListener('change', handleSystemChange);
    return () => {
      window.removeEventListener('storage', handleStorage);
      mediaQuery.removeEventListener('change', handleSystemChange);
    };
  }, []);

  const toggleTheme = () => {
    const osDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const targetDark = !isDarkMode;
    const targetScheme = targetDark ? 'dark' : 'light';

    if (targetDark === osDark) {
      localStorage.removeItem('theme');
    } else {
      localStorage.setItem('theme', targetScheme);
    }

    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', targetDark === osDark ? 'light dark' : targetScheme);
    }

    document.body.classList.toggle('dark-mode', targetDark);
    document.documentElement.classList.toggle('dark-mode', targetDark);
    setIsDarkMode(targetDark);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  return (
    <div className="app-container">
      <a href="#main-content" className="skip-link">
        Salta al contenuto principale
      </a>
      <SeasonalOverlay season={season} />
      <SeasonalControl season={season} onChange={handleSeasonChange} />
      <ScrollToTopAndTitle />
      <header className="navbar-wrapper">
        <nav className="editorial-nav" aria-label="Navigazione principale">
          {/* Logo / Brand con stile editoriale */}
          <Link
            to="/"
            onClick={scrollToTop}
            className="brand-link"
            aria-label="Home page Dott.ssa Eleonora Mariotti"
          >
            <div className="brand-text">
              <span className="brand-name">Dott.ssa Eleonora Mariotti</span>
              <span className="brand-tagline">Logopedista • Sassoferrato • Ancona • Jesi</span>
            </div>
          </Link>

          {/* Menu Desktop */}
          <div className="nav-links">
            <NavLink
              to="/"
              end
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Home
            </NavLink>
            <NavLink
              to="/chi-sono"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Chi sono
            </NavLink>
            <NavLink
              to="/servizi"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Servizi
            </NavLink>
            <NavLink
              to="/sedi"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Sedi
            </NavLink>
            <NavLink
              to="/contatti"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Contatti
            </NavLink>
            <NavLink
              to="/blog"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Le mie tesi
            </NavLink>
            <NavLink
              to="/testimonianze"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Cosa dicono di me
            </NavLink>
            <NavLink
              to="/faq"
              onClick={scrollToTop}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              FAQ
            </NavLink>

            {/* CTA Prenota un colloquio in Terracotta */}
            <NavLink
              to="/contatti"
              onClick={scrollToTop}
              className={({ isActive }) => `cta-colloquio-btn ${isActive ? 'active' : ''}`}
            >
              <CalendarCheck size={16} className="btn-icon" />
              <span>Prenota un colloquio</span>
            </NavLink>

            {/* Theme toggle */}
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Passa alla modalità chiara' : 'Passa alla modalità scura'}
              title={isDarkMode ? 'Passa alla modalità chiara' : 'Passa alla modalità scura'}
            >
              {isDarkMode ? (
                <Sun size={18} className="sun-icon" />
              ) : (
                <Moon size={18} className="moon-icon" />
              )}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="mobile-actions">
            <button
              type="button"
              className="theme-toggle mobile-theme"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Passa alla modalità chiara' : 'Passa alla modalità scura'}
              title={isDarkMode ? 'Passa alla modalità chiara' : 'Passa alla modalità scura'}
            >
              {isDarkMode ? (
                <Sun size={18} className="sun-icon" />
              ) : (
                <Moon size={18} className="moon-icon" />
              )}
            </button>

            <button
              ref={hamburgerBtnRef}
              type="button"
              className="hamburger-btn"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label={open ? 'Chiudi menu di navigazione' : 'Apri menu di navigazione'}
            >
              <span className={`bar ${open ? 'open' : ''}`}></span>
              <span className={`bar ${open ? 'open' : ''}`}></span>
              <span className={`bar ${open ? 'open' : ''}`}></span>
            </button>
          </div>
        </nav>

        {/* Mobile drawer con transizione fluida */}
        {open && (
          <div ref={mobileMenuRef} className="mobile-menu-drawer" role="dialog" aria-modal="true" aria-label="Menu da mobile">
            <NavLink
              to="/"
              end
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Home
            </NavLink>
            <NavLink
              to="/chi-sono"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Chi sono
            </NavLink>
            <NavLink
              to="/servizi"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Servizi
            </NavLink>
            <NavLink
              to="/sedi"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Le Mie Sedi
            </NavLink>
            <NavLink
              to="/contatti"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Contatti &amp; Ricevimento
            </NavLink>
            <NavLink
              to="/blog"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Le mie tesi
            </NavLink>
            <NavLink
              to="/testimonianze"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Cosa dicono di me
            </NavLink>
            <NavLink
              to="/faq"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              Domande Frequenti
            </NavLink>
            <NavLink
              to="/contatti"
              onClick={() => { setOpen(false); scrollToTop(); }}
              className="mobile-cta-link"
            >
              <span>Prenota un colloquio</span>
              <CalendarCheck size={16} />
            </NavLink>
          </div>
        )}
      </header>

      <main className="main-content" id="main-content">
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              style={{
                minHeight: '60vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem',
                color: 'var(--text-secondary, #5a6570)',
                fontSize: '0.95rem',
              }}
            >
              <span>Caricamento della pagina in corso…</span>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <MatSnackBarContainer />
      <CookieConsentBanner />

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <h3>Dott.ssa Eleonora Mariotti</h3>
            <p>
              <strong>Logopedista</strong> — Iscritta all&apos;Albo TSRM-PSTRP AN-AP-FM-MC n. 336.<br />
              Percorsi clinici personalizzati a Sassoferrato (Via Roma 39), Ancona (Via Rossa Guido 8) e Jesi (Viale Gallodoro 70/a).
            </p>
            <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', opacity: 0.9 }}>
              P.IVA: 02953590425 · PEC: eleonora.mariotti@pec.tsrm-pstrp.org
            </p>
          </div>

          <div className="footer-links-col">
            <span className="col-title">Navigazione</span>
            <Link to="/chi-sono" onClick={scrollToTop}>Chi sono</Link>
            <Link to="/servizi" onClick={scrollToTop}>Servizi</Link>
            <Link to="/sedi" onClick={scrollToTop}>Le Sedi</Link>
            <Link to="/contatti" onClick={scrollToTop}>Contatti</Link>
            <Link to="/blog" onClick={scrollToTop}>Le mie tesi</Link>
            <Link to="/testimonianze" onClick={scrollToTop}>Testimonianze</Link>
            <Link to="/faq" onClick={scrollToTop}>FAQ</Link>
          </div>

          <div className="footer-links-col">
            <span className="col-title">Contatti &amp; Legale</span>
            <a href="tel:+393661460520">+39 366 146 0520</a>
            <a href="mailto:mariotti.eleonora14@gmail.com">mariotti.eleonora14&#64;gmail.com</a>
            <span>Lun - Ven: 09:00 - 20:00</span>
            <Link to="/privacy-policy" onClick={scrollToTop}>Privacy Policy</Link>
            <Link to="/cookie-policy" onClick={scrollToTop}>Cookie Policy</Link>
            <button
              type="button"
              onClick={openConsentPreferences}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'inherit',
                font: 'inherit',
                textAlign: 'left',
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Preferenze Cookie
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {year} Dott.ssa Eleonora Mariotti — Logopedista — P.IVA 02953590425 — Albo TSRM-PSTRP AN-AP-FM-MC n. 336
          </span>
          <div className="social-links">
            <a
              href="https://www.instagram.com/logopedista_eleonora_mariotti?igsh=OGI2NzF1ZG92bmhm"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Segui su Instagram"
            >
              <img src="/assets/images/instagram.png" alt="Instagram" width="20" height="20" />
            </a>
            <a
              href="mailto:mariotti.eleonora14@gmail.com"
              aria-label="Scrivi un'email"
            >
              <img src="/assets/images/gmail.png" alt="Gmail" width="20" height="20" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
