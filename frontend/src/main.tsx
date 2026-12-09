import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import App from './App';
import { HomePage } from './pages/home/HomePage';
import './styles/azure-blue.css';
import './styles.scss';

// Lazy loading delle rotte secondarie (code-splitting on-demand)
const AboutPage = React.lazy(() => import('./pages/about/AboutPage').then(m => ({ default: m.AboutPage })));
const ServicesPage = React.lazy(() => import('./pages/services/ServicesPage').then(m => ({ default: m.ServicesPage })));
const BlogPage = React.lazy(() => import('./pages/blog/BlogPage').then(m => ({ default: m.BlogPage })));
const TestimonialsPage = React.lazy(() => import('./pages/testimonials/TestimonialsPage').then(m => ({ default: m.TestimonialsPage })));
const FaqPage = React.lazy(() => import('./pages/faq/FaqPage').then(m => ({ default: m.FaqPage })));
const SediPage = React.lazy(() => import('./pages/sedi/SediPage').then(m => ({ default: m.SediPage })));
const ContattiPage = React.lazy(() => import('./pages/contatti/ContattiPage').then(m => ({ default: m.ContattiPage })));
const PrivacyPage = React.lazy(() => import('./pages/privacy/PrivacyPage').then(m => ({ default: m.PrivacyPage })));
const CookiePage = React.lazy(() => import('./pages/cookie/CookiePage').then(m => ({ default: m.CookiePage })));

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<HomePage />} />
          <Route path="chi-sono" element={<AboutPage />} />
          <Route path="servizi" element={<ServicesPage />} />
          <Route path="sedi" element={<SediPage />} />
          <Route path="contatti" element={<ContattiPage />} />
          <Route path="contact" element={<Navigate to="/contatti" replace />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogPage />} />
          <Route path="testimonianze" element={<TestimonialsPage />} />
          <Route path="privacy-policy" element={<PrivacyPage />} />
          <Route path="cookie-policy" element={<CookiePage />} />
          <Route path="privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
