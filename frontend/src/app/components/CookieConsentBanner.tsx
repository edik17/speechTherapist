import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, X } from 'lucide-react';
import { useConsent } from '../../core/services/consent.service';
import './CookieConsentBanner.scss';

export function CookieConsentBanner() {
  const {
    consent,
    shouldShowBanner,
    isPreferencesModal,
    acceptAllConsent,
    rejectNonEssentialConsent,
    saveConsentPreferences,
    closeConsentBannerAsReject,
    closeConsentModalOnly,
  } = useConsent();

  const [showCustomize, setShowCustomize] = useState(false);
  const [mapsEnabled, setMapsEnabled] = useState(consent.externalMaps);

  useEffect(() => {
    setMapsEnabled(consent.externalMaps);
    if (isPreferencesModal) {
      setShowCustomize(true);
    }
  }, [consent.externalMaps, isPreferencesModal]);

  useEffect(() => {
    if (!shouldShowBanner) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (consent.decided && isPreferencesModal) {
          closeConsentModalOnly();
        } else {
          closeConsentBannerAsReject();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shouldShowBanner, consent.decided, isPreferencesModal, closeConsentBannerAsReject, closeConsentModalOnly]);

  if (!shouldShowBanner) return null;

  const handleClose = () => {
    if (consent.decided && isPreferencesModal) {
      closeConsentModalOnly();
    } else {
      closeConsentBannerAsReject();
    }
  };

  return (
    <div
      className="cookie-banner-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-banner-heading"
    >
      <div className="cookie-banner">
        <div className="cookie-banner-header">
          <h2 id="cookie-banner-heading" className="cookie-banner-title">
            <Shield size={20} aria-hidden="true" />
            <span>Gestione Privacy &amp; Cookie</span>
          </h2>
          <button
            type="button"
            className="cookie-banner-close"
            onClick={handleClose}
            aria-label={
              consent.decided && isPreferencesModal
                ? 'Chiudi finestra preferenze'
                : 'Chiudi e rifiuta i servizi non tecnici'
            }
            title="Chiudi (equivalente al rifiuto dei servizi opzionali)"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="cookie-banner-text">
          Questo sito non utilizza cookie di profilazione né strumenti di tracciamento o analytics.
          Utilizziamo esclusivamente una preferenza tecnica locale (tema chiaro/scuro e memorizzazione di questa scelta)
          e, solo previo tuo consenso esplicito, le mappe interattive di terze parti (OpenStreetMap) nella pagina Sedi,
          che trasmettono il tuo indirizzo IP ai server di OpenStreetMap.{' '}
          Consulta l&apos;<Link to="/privacy-policy">Informativa Privacy</Link> e la{' '}
          <Link to="/cookie-policy">Cookie Policy</Link>.
        </p>

        {showCustomize && (
          <div className="cookie-prefs-panel">
            <div className="cookie-pref-item">
              <div className="pref-info">
                <strong>Preferenze tecniche strettamente necessarie</strong>
                <span>
                  Memorizzazione locale del tema chiaro/scuro e della tua scelta di consenso. Nessun dato personale o tracciamento.
                </span>
              </div>
              <span className="pref-badge">Sempre attive</span>
            </div>

            <div className="cookie-pref-item">
              <div className="pref-info">
                <strong>Mappe interattive di terze parti (OpenStreetMap)</strong>
                <span>
                  Consente il caricamento delle mappe nella pagina Sedi. Richiede la trasmissione dell&apos;indirizzo IP ai server OpenStreetMap.
                </span>
              </div>
              <label className="cookie-toggle">
                <input
                  type="checkbox"
                  checked={mapsEnabled}
                  onChange={(e) => setMapsEnabled(e.target.checked)}
                />
                <span>{mapsEnabled ? 'Attive' : 'Disattive'}</span>
              </label>
            </div>
          </div>
        )}

        <div className="cookie-banner-actions">
          <button
            type="button"
            className="cookie-btn cookie-btn-secondary"
            onClick={() => setShowCustomize((prev) => !prev)}
          >
            {showCustomize ? 'Nascondi dettagli' : 'Personalizza'}
          </button>

          {showCustomize ? (
            <button
              type="button"
              className="cookie-btn cookie-btn-equal"
              onClick={() => saveConsentPreferences({ externalMaps: mapsEnabled })}
            >
              Salva preferenze
            </button>
          ) : null}

          <button
            type="button"
            className="cookie-btn cookie-btn-equal"
            onClick={rejectNonEssentialConsent}
          >
            Rifiuta
          </button>

          <button
            type="button"
            className="cookie-btn cookie-btn-equal"
            onClick={acceptAllConsent}
          >
            Accetta
          </button>
        </div>
      </div>
    </div>
  );
}
