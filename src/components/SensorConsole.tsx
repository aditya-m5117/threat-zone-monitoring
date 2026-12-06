import { Crosshair, Droplets, Flame, Gauge, MapPin, RotateCcw, Thermometer } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { SensorKey, SensorReadings } from '../lib/history';
import SerialConnection from './SerialConnection';
import {
  GAS_HIGH_THRESHOLD,
  GAS_MEDIUM_THRESHOLD,
  TEMP_HIGH_THRESHOLD,
  TEMP_MEDIUM_THRESHOLD,
  type ThreatLevel,
} from '../lib/threatLogic';

interface SensorConsoleProps {
  readings: SensorReadings;
  serialConnected: boolean;
  dhtSourceActive: boolean;
  latitude: number;
  longitude: number;
  level: ThreatLevel;
  onReadingChange: (key: SensorKey, value: number | boolean) => void;
  onDhtReading: (reading: { temperature: number; humidity: number }) => void;
  onSerialConnectionChange: (connected: boolean) => void;
  onUseSimulation: () => void;
  onCoordinateChange: (key: 'latitude' | 'longitude', value: number) => void;
  onResetLocation: () => void;
}

interface RangeControlProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  note: string;
  disabled?: boolean;
  icon: typeof Gauge;
  tone: string;
  onChange: (value: number) => void;
}

function RangeControl({ id, label, value, unit, min, max, note, icon: Icon, tone, onChange, disabled = false }: RangeControlProps) {
  const progress = ((value - min) / (max - min)) * 100;
  return (
    <div className={`range-control sensor-${tone}`}>
      <div className="range-head">
        <label htmlFor={id} className="range-label"><Icon size={15} /> {label}</label>
        <strong className="range-value">{value}<small>{unit}</small></strong>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step="1"
        value={value}
        disabled={disabled}
        style={{ '--range-progress': `${progress}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        aria-label={`${label}: ${value} ${unit}`}
      />
      <div className="range-scale"><span>{min}</span><span>{max}</span></div>
      <p className="range-note">{note}</p>
    </div>
  );
}

function coordinateValue(raw: string): number | null {
  if (raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export default function SensorConsole({
  readings,
  serialConnected,
  dhtSourceActive,
  latitude,
  longitude,
  level,
  onReadingChange,
  onDhtReading,
  onSerialConnectionChange,
  onUseSimulation,
  onCoordinateChange,
  onResetLocation,
}: SensorConsoleProps) {
  return (
    <aside className="panel sensor-console" aria-labelledby="console-title">
      <div className="panel-heading console-heading">
        <div>
          <div className="eyebrow"><Gauge size={13} /> INPUT CONSOLE</div>
          <h2 id="console-title">Sensor controls</h2>
        </div>
        <span className="console-live-dot" aria-hidden="true" />
      </div>
      <p className="console-intro">
        {serialConnected
          ? 'Temperature and humidity are coming from the DHT11. Gas and flame remain simulated.'
          : dhtSourceActive
            ? 'Showing the last DHT11 sample. Connect the ESP32 for live updates or switch back to simulation.'
            : 'Adjust simulated readings or connect the ESP32 DHT11 over USB.'}
      </p>
      <SerialConnection onReading={onDhtReading} onConnectionChange={onSerialConnectionChange} />

      <div className="coordinate-section">
        <div className="subsection-head">
          <span><MapPin size={14} /> MAP LOCATION</span>
          <button type="button" className="text-action" onClick={onResetLocation}>
            <RotateCcw size={12} /> Reset
          </button>
        </div>
        <div className="coordinate-grid">
          <label className="coordinate-input">
            <span>LATITUDE</span>
            <input
              aria-label="Latitude"
              type="number"
              min="-90"
              max="90"
              step="0.000001"
              value={latitude.toFixed(6)}
              onChange={(event) => {
                const next = coordinateValue(event.currentTarget.value);
                if (next !== null && next >= -90 && next <= 90) onCoordinateChange('latitude', next);
              }}
            />
          </label>
          <label className="coordinate-input">
            <span>LONGITUDE</span>
            <input
              aria-label="Longitude"
              type="number"
              min="-180"
              max="180"
              step="0.000001"
              value={longitude.toFixed(6)}
              onChange={(event) => {
                const next = coordinateValue(event.currentTarget.value);
                if (next !== null && next >= -180 && next <= 180) onCoordinateChange('longitude', next);
              }}
            />
          </label>
        </div>
        <p className="console-footnote"><Crosshair size={11} /> Valid latitude −90 to 90 · longitude −180 to 180</p>
      </div>

      <div className="console-divider" />
      <div className="subsection-head readings-head"><span><Gauge size={14} /> {dhtSourceActive ? 'MIXED SENSOR INPUTS' : 'SIMULATED READINGS'}</span><span className="input-count">04 INPUTS</span></div>
      <div className="range-list">
        <RangeControl
          id="gas-reading"
          label="Gas reading"
          value={readings.gas}
          unit=" AU"
          min={0}
          max={1000}
          note="Arbitrary demonstration units"
          icon={Gauge}
          tone="gas"
          onChange={(value) => onReadingChange('gas', value)}
        />
        <RangeControl
          id="temperature-reading"
          label="Temperature"
          value={readings.temperature}
          unit="°C"
          min={0}
          max={100}
          note={serialConnected ? 'Live DHT11 reading over USB' : dhtSourceActive ? 'Last DHT11 sample' : 'Demonstration sensor value'}
          disabled={serialConnected}
          icon={Thermometer}
          tone="temperature"
          onChange={(value) => onReadingChange('temperature', value)}
        />
        <RangeControl
          id="humidity-reading"
          label="Humidity"
          value={readings.humidity}
          unit="%"
          min={0}
          max={100}
          note={serialConnected ? 'Live DHT11 reading · not used for classification' : 'Displayed only—not used for classification'}
          disabled={serialConnected}
          icon={Droplets}
          tone="humidity"
          onChange={(value) => onReadingChange('humidity', value)}
        />
      </div>

      {dhtSourceActive && !serialConnected && (
        <button type="button" className="button-quiet simulation-source-action" onClick={onUseSimulation}>
          Switch temperature and humidity to simulation
        </button>
      )}

      <label className={`flame-control ${readings.flame ? 'flame-active' : ''}`}>
        <span className="flame-icon"><Flame size={17} /></span>
        <span className="flame-copy"><strong>Flame detected</strong><small>{readings.flame ? 'Signal active · forces HIGH' : 'Toggle to simulate a flame signal'}</small></span>
        <input
          type="checkbox"
          checked={readings.flame}
          onChange={(event) => onReadingChange('flame', event.currentTarget.checked)}
          aria-label="Flame detected"
        />
        <span className="toggle-track" aria-hidden="true"><span /></span>
      </label>

      <div className="threshold-summary">
        <div className="threshold-summary-title">DEMONSTRATION THRESHOLDS</div>
        <div><span className="threshold-chip high-chip">HIGH</span> flame, gas ≥ {GAS_HIGH_THRESHOLD}, or temp ≥ {TEMP_HIGH_THRESHOLD}°C</div>
        <div><span className="threshold-chip medium-chip">MED</span> gas ≥ {GAS_MEDIUM_THRESHOLD}, or temp ≥ {TEMP_MEDIUM_THRESHOLD}°C</div>
        <p>Illustrative rules only. Humidity does not affect the threat level.</p>
      </div>
      <div className={`console-level-indicator level-${level.toLowerCase()}`}>
        <span className="console-level-beacon" /> Current classification <strong>{level}</strong>
      </div>
    </aside>
  );
}
