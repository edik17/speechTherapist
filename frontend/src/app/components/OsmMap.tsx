import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface OsmMapProps {
  lat: number;
  lng: number;
  title: string;
  address: string;
  zoom?: number;
}

export function OsmMap({ lat, lng, title, address, zoom = 16 }: OsmMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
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
  }, [lat, lng, title, address, zoom]);

  return (
    <div
      ref={containerRef}
      className="sede-map-iframe"
      role="region"
      aria-label={`Mappa interattiva di ${title}`}
    />
  );
}
