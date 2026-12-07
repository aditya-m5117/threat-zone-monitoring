import { useState } from 'react';
import { Droplets, Thermometer } from 'lucide-react';
import SerialConnection from './components/SerialConnection';

interface SensorReading {
  temperature: number;
  humidity: number;
}

function ReadingCard({
  label,
  value,
  unit,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  detail: string;
  icon: typeof Thermometer;
  tone: 'temperature' | 'humidity';
}) {
  return (
    <article className={`reading-card reading-card-${tone}`}>
      <div className="reading-card-top">
        <span className="reading-card-icon"><Icon size={19} aria-hidden="true" /></span>
        <span className="reading-card-label">{label}</span>
      </div>
      <div className="reading-card-value" aria-live="polite">
        <strong>{value}</strong><span>{unit}</span>
      </div>
      <p>{detail}</p>
    </article>
  );
}

export default function App() {
  const [reading, setReading] = useState<SensorReading | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');

  function updateReading(next: SensorReading) {
    setReading(next);
    setLastUpdated(new Date().toLocaleTimeString());
  }

  const connectionLabel = connected
    ? reading ? 'Receiving sensor data' : 'Connected · waiting for first reading'
    : 'ESP32 not connected';

  return (
    <main className="sensor-page">
      <div className="sensor-dashboard">
        <header className="sensor-header">
          <a className="sensor-brand" href="#top" aria-label="Room readings home">
            <span className="sensor-brand-mark" aria-hidden="true"><ActivityMark /></span>
            <span><strong>FIELD / NODE</strong><small>ROOM READINGS</small></span>
          </a>
          <div className={`connection-badge ${connected ? 'connection-badge-connected' : ''}`}>
            <span aria-hidden="true" />{connected ? 'ESP32 CONNECTED' : 'WAITING FOR DEVICE'}
          </div>
        </header>

        <section className="sensor-intro" id="top">
          <p className="sensor-eyebrow">TEMPERATURE &amp; HUMIDITY</p>
          <h1>Room conditions</h1>
          <p className="sensor-intro-copy">Live readings from the DHT11 sensor connected to your ESP32.</p>
        </section>

        <section className="reading-grid" aria-label="Live sensor readings">
          <ReadingCard
            label="Temperature"
            value={reading ? reading.temperature.toFixed(2) : '—'}
            unit="°C"
            detail={reading ? (connected ? 'Live from DHT11' : 'Last received reading') : 'Waiting for a real reading'}
            icon={Thermometer}
            tone="temperature"
          />
          <ReadingCard
            label="Humidity"
            value={reading ? reading.humidity.toFixed(2) : '—'}
            unit="%"
            detail={reading ? (connected ? 'Live from DHT11' : 'Last received reading') : 'Waiting for a real reading'}
            icon={Droplets}
            tone="humidity"
          />
        </section>

        <section className="connection-panel" aria-labelledby="connection-title">
          <div className="connection-panel-heading">
            <div>
              <p className="sensor-eyebrow">DEVICE CONNECTION</p>
              <h2 id="connection-title">Connect your sensor</h2>
            </div>
            <span className={`connection-indicator ${connected ? 'connection-indicator-on' : ''}`} aria-hidden="true" />
          </div>
          <p className="connection-state" role="status">{connectionLabel}</p>
          <SerialConnection onReading={updateReading} onConnectionChange={setConnected} />
        </section>

        <footer className="sensor-footer">
          <span>{lastUpdated ? `Last reading received at ${lastUpdated}` : 'No readings received yet'}</span>
          <span>ESP32 · DHT11 · USB serial</span>
        </footer>
      </div>
    </main>
  );
}

function ActivityMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none">
      <path d="M3 17h6l3-9 6 17 4-11 2 3h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
