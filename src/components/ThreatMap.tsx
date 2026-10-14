import { Crosshair, MapPin, Radio } from 'lucide-react';
import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import type { ThreatLevel } from '../lib/threatLogic';

interface ThreatMapProps {
  latitude: number;
  longitude: number;
  level: ThreatLevel;
}

const ZONES: Array<{
  level: ThreatLevel;
  radius: number;
  color: string;
  fillOpacity: number;
  caption: string;
}> = [
  { level: 'LOW', radius: 300, color: '#69cba6', fillOpacity: 0.12, caption: 'Normal simulated conditions' },
  { level: 'MEDIUM', radius: 200, color: '#f1b65d', fillOpacity: 0.17, caption: 'Elevated simulated readings' },
  { level: 'HIGH', radius: 100, color: '#ff7181', fillOpacity: 0.23, caption: 'Flame or high simulated readings' },
];

export default function ThreatMap({ latitude, longitude, level }: ThreatMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 15,
      zoomControl: false,
      scrollWheelZoom: true,
      preferCanvas: true,
    });
    mapRef.current = map;

    maplibreGL({ style: 'https://tiles.openfreemap.org/styles/dark' }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const layers = L.layerGroup().addTo(map);
    layersRef.current = layers;

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(containerRef.current);
    window.requestAnimationFrame(() => map.invalidateSize());

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;

    const point: L.LatLngExpression = [latitude, longitude];
    map.setView(point, map.getZoom(), { animate: false });
    layers.clearLayers();

    ZONES.forEach((zone) => {
      const active = zone.level === level;
      L.circle(point, {
        radius: zone.radius,
        color: zone.color,
        weight: active ? 3 : 1.5,
        opacity: active ? 1 : 0.7,
        fillColor: zone.color,
        fillOpacity: active ? zone.fillOpacity : zone.fillOpacity * 0.72,
        dashArray: active ? undefined : '5 5',
      })
        .bindTooltip(`${zone.level} threat zone · ${zone.radius} m illustrative radius`)
        .addTo(layers);
    });

    const marker = L.marker(point, {
      icon: L.divIcon({
        className: 'station-marker-icon',
        html: '<span class="station-marker-pulse"></span><span class="station-marker-dot"></span>',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      }),
      title: 'Simulated Monitoring Station',
      alt: 'Simulated Monitoring Station',
    });
    marker
      .bindTooltip('Simulated Monitoring Station', { direction: 'top', offset: [0, -12] })
      .bindPopup(`<strong>Simulated Monitoring Station</strong><br/>Current threat level: ${level}<br/>Latitude: ${latitude.toFixed(6)}<br/>Longitude: ${longitude.toFixed(6)}`)
      .addTo(layers);
  }, [latitude, longitude, level]);

  const activeZone = ZONES.find((zone) => zone.level === level)!;

  return (
    <section className="panel map-panel" aria-labelledby="map-title">
      <div className="panel-heading map-panel-heading">
        <div>
          <div className="eyebrow"><Crosshair size={13} /> SPATIAL OVERVIEW</div>
          <h2 id="map-title">GIS hazard-zone map</h2>
        </div>
        <span className="map-mode-tag"><Radio size={13} /> INTERACTIVE</span>
      </div>

      <div className="map-wrap">
        <div
          ref={containerRef}
          className="leaflet-map"
          role="application"
          aria-label={`Threat zone map centered at latitude ${latitude.toFixed(6)}, longitude ${longitude.toFixed(6)}`}
        />
        <div className="map-coordinate-chip">
          <MapPin size={13} />
          <span>{Math.abs(latitude).toFixed(6)}° {latitude >= 0 ? 'N' : 'S'}</span>
          <span className="coord-divider">/</span>
          <span>{Math.abs(longitude).toFixed(6)}° {longitude >= 0 ? 'E' : 'W'}</span>
        </div>
        <span className="map-scale-note">Illustrative zones · not to scale</span>
      </div>

      <div className="map-footer">
        <div className="zone-legend" aria-label="Threat zone legend">
          {ZONES.map((zone) => (
            <div className={`zone-legend-item ${zone.level === level ? 'is-current' : ''}`} key={zone.level}>
              <span className="legend-swatch" style={{ backgroundColor: zone.color }} />
              <span className="zone-legend-copy">
                <strong>{zone.level}</strong>
                <span>{zone.radius} m display radius</span>
              </span>
              {zone.level === level && <span className="current-marker">CURRENT</span>}
            </div>
          ))}
        </div>
        <div className="map-current-readout">
          <span className="mini-label">HIGHLIGHTED ZONE</span>
          <strong className={`level-text level-${level.toLowerCase()}`}>{level} · {activeZone.radius} m</strong>
          <span>Display radius—not a calculated danger distance.</span>
        </div>
      </div>
      <p className="map-caption">Map tiles by OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors. Coordinates and zones are illustrative.</p>
    </section>
  );
}
