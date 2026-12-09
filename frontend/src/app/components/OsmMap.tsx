import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPin } from 'lucide-react';
import { saveConsentPreferences, useConsent } from '../../core/services/consent.service';

export interface OsmMapProps {
  lat: number;
  lng: number;
  title: string;
  address: string;
  zoom?: number;
}

export function OsmMap({ lat, lng, title, address, zoom = 16 }: OsmMapProps) {
  const { consent } = useConsent();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!consent.externalMaps) return;
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [lat, lng],
      zoom,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'osm-custom-pin',
      html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0Z" fill="#D46A4E"/>
        <circle cx="14" cy="14" r="5.5" fill="#FFFFFF"/>
      </svg>`,
      iconSize: [28, 36],
      iconAnchor: [14, 36],
      popupAnchor: [0, -32],
    });

    L.marker([lat, lng], { icon: pinIcon })
      .addTo(map)
      .bindPopup(`<strong>${title}</strong><br/>${address}`);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [consent.externalMaps, lat, lng, title, address, zoom]);

  if (!consent.externalMaps) {
    const externalOsmUrl = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(String(lat))}&mlon=${encodeURIComponent(String(lng))}#map=${zoom}/${lat}/${lng}`;
    return (
      <div
        className="sede-map-iframe"
        role="region"
        aria-label={`Mappa di ${title} bloccata per privacy`}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '1.25rem',
          gap: '0.75rem',
          background: 'var(--bg-elevated, #f7f4ee)',
          border: '1px solid var(--border-subtle, rgba(27, 59, 54, 0.16))',
          borderRadius: '14px',
        }}
      >
        <MapPin size={24} aria-hidden="true" />
        <p style={{ margin: 0, fontSize: '0.9rem', maxWidth: '42ch' }}>
          Mappa interattiva (OpenStreetMap) disattivata per tutelare la tua privacy:
          il caricamento trasmette il tuo indirizzo IP ai server di OpenStreetMap.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
          <button
            type="button"
            className="mat-mdc-button-base mat-mdc-raised-button"
            onClick={() => saveConsentPreferences({ externalMaps: true })}
          >
            <span className="mdc-button__label">Accetta e carica mappa</span>
          </button>
          <a
            href={externalOsmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mat-mdc-button-base mat-mdc-outlined-button"
          >
            <span className="mdc-button__label">Apri su OpenStreetMap</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="sede-map-iframe"
      role="region"
      aria-label={`Mappa interattiva di ${title}`}
    />
  );
}
