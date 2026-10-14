import {
  Activity,
  BarChart3,
  CircleDot,
  ClipboardList,
  Clock3,
  Cpu,
  Droplets,
  FlaskConical,
  Gauge,
  Map,
  MapPin,
  Radio,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Thermometer,
  WifiOff,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import EventHistory from './components/EventHistory';
import ScenarioTable from './components/ScenarioTable';
import SensorConsole from './components/SensorConsole';
import ThreatMap from './components/ThreatMap';
import TrendChart from './components/TrendChart';
import { createEvent, sensorSignature, type EventRecord, type SensorKey, type SensorReadings } from './lib/history';
import {
  classifyThreat,
  GAS_HIGH_THRESHOLD,
  GAS_MEDIUM_THRESHOLD,
  TEMP_HIGH_THRESHOLD,
  TEMP_MEDIUM_THRESHOLD,
  type ThreatLevel,
} from './lib/threatLogic';

const DEFAULT_LOCATION = { latitude: 12.8406, longitude: 80.1534 };
const DEFAULT_READINGS: SensorReadings = {
  gas: 250,
  temperature: 30,
  humidity: 55,
  flame: false,
};
const MAX_HISTORY = 500;

const LEVEL_COPY: Record<ThreatLevel, { message: string; short: string; icon: typeof ShieldCheck }> = {
  LOW: { message: 'Conditions are currently normal.', short: 'NORMAL CONDITIONS', icon: ShieldCheck },
  MEDIUM: { message: 'Monitor the situation closely.', short: 'ELEVATED READINGS', icon: Activity },
  HIGH: { message: 'Immediate attention required!', short: 'HIGH THREAT', icon: ShieldAlert },
};

const NAVIGATION = [
  { href: '#overview', label: 'Overview', icon: Map },
  { href: '#trends', label: 'Sensor trends', icon: BarChart3 },
  { href: '#history', label: 'Event history', icon: Clock3 },
  { href: '#scenarios', label: 'Scenario tests', icon: FlaskConical },
  { href: '#status', label: 'System status', icon: Radio },
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="23" cy="25" r="16" stroke="currentColor" strokeOpacity=".24" strokeWidth="1.3" />
        <circle cx="23" cy="25" r="10.5" stroke="currentColor" strokeWidth="2" strokeDasharray="39 27" transform="rotate(-42 23 25)" />
        <circle cx="23" cy="25" r="3.3" fill="currentColor" />
        <path d="M23 3v8M23 39v6M1 25h8M37 25h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".72" />
        <circle cx="39" cy="10" r="2.2" fill="#f1b65d" />
      </svg>
    </span>
  );
}

function MetricCard({
  label,
  value,
  unit,
  note,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  unit?: string;
  note: string;
  icon: typeof Gauge;
  tone: string;
}) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <div className="metric-topline"><span>{label}</span><Icon size={15} aria-hidden="true" /></div>
      <div className="metric-number">{value}<small>{unit}</small></div>
      <div className="metric-note">{note}</div>
    </article>
  );
}

export default function App() {
  const [readings, setReadings] = useState<SensorReadings>(DEFAULT_READINGS);
  const [latitude, setLatitude] = useState(DEFAULT_LOCATION.latitude);
  const [longitude, setLongitude] = useState(DEFAULT_LOCATION.longitude);
  const level = classifyThreat(readings.gas, readings.temperature, readings.flame);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const lastSignatureRef = useRef<string | null>(null);
  const levelCopy = LEVEL_COPY[level];
  const LevelIcon = levelCopy.icon;

  useEffect(() => {
    const signature = sensorSignature(readings, level);
    if (signature === lastSignatureRef.current) return;
    lastSignatureRef.current = signature;
    setEvents((previous) => [...previous, createEvent(readings, level)].slice(-MAX_HISTORY));
  }, [readings, level]);

  function updateReading(key: SensorKey, value: number | boolean) {
    if (key === 'flame') {
      setReadings((previous) => ({ ...previous, flame: Boolean(value) }));
      return;
    }
    setReadings((previous) => ({ ...previous, [key]: Number(value) }));
  }

  function updateCoordinate(key: 'latitude' | 'longitude', value: number) {
    if (key === 'latitude') setLatitude(value);
    else setLongitude(value);
  }

  function clearHistory() {
    setEvents([]);
    lastSignatureRef.current = sensorSignature(readings, level);
  }

  const mediumMessage = level === 'LOW'
    ? 'Every reading is below the demonstration thresholds.'
    : level === 'MEDIUM'
      ? 'One or more simulated readings crossed a medium threshold.'
      : 'A simulated flame or high threshold is present.';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand-lockup" href="#overview" aria-label="Threat Zone dashboard home">
          <BrandMark />
          <span className="brand-copy"><strong>THREAT<span> / </span>ZONE</strong><small>MONITORING SYSTEM</small></span>
        </a>
        <div className="sidebar-separator" />
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Dashboard sections">
          {NAVIGATION.map(({ href, label, icon: Icon }, index) => (
            <a href={href} key={href} className={index === 0 ? 'nav-active' : ''}>
              <Icon size={16} aria-hidden="true" /><span>{label}</span>{index === 0 && <span className="nav-indicator" />}
            </a>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-status-card">
          <div className="status-card-icon"><SlidersHorizontal size={15} /></div>
          <div><strong>Simulation mode</strong><span>Hardware not connected</span></div>
          <span className="status-online-dot" />
        </div>
        <div className="sidebar-version"><span>PROTOTYPE</span><span>v2.0</span></div>
      </aside>

      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-path"><span>THREAT / ZONE</span><span className="path-slash">/</span> LIVE DASHBOARD</div>
          <div className="topbar-right">
            <span className="simulation-pill"><span /> SIMULATION MODE</span>
            <span className="topbar-coordinate"><MapPin size={13} /> {latitude.toFixed(4)}, {longitude.toFixed(4)}</span>
          </div>
        </header>

        <div className="page-content">
          <section className="hero-band" id="overview">
            <div className="hero-content">
              <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> MULTIDISCIPLINARY PROJECT <span className="eyebrow-divider">/</span> SOFTWARE PROTOTYPE V2</div>
              <h1>Threat-zone<br /><span>monitoring.</span></h1>
              <p>Spatial context for simulated sensor conditions.</p>
              <div className="hero-meta"><span><CircleDot size={13} /> LIVE SIMULATION</span><span>LOCAL SESSION · NO HARDWARE</span></div>
            </div>
            <div className={`hero-readout level-${level.toLowerCase()}`}>
              <div className="readout-topline"><span>CLASSIFICATION</span><span className="readout-beacon" /></div>
              <div className="readout-level">{level}<small>THREAT</small></div>
              <div className="readout-message"><LevelIcon size={15} />{levelCopy.message}</div>
              <div className="readout-context">{mediumMessage}</div>
            </div>
          </section>

          <div className="simulation-disclaimer" role="note">
            <span className="disclaimer-icon"><ShieldAlert size={15} /></span>
            <p><strong>SIMULATION MODE</strong><span>Sensor values and hazard zones are illustrative. These thresholds are not validated real-world safety limits.</span></p>
            <span className="disclaimer-tag">PROTOTYPE ONLY</span>
          </div>

          <section className="metrics-grid" aria-label="Current simulated sensor readings">
            <MetricCard label="Gas reading" value={String(readings.gas)} unit="AU" note="Arbitrary units" icon={Gauge} tone="gas" />
            <MetricCard label="Temperature" value={String(readings.temperature)} unit="°C" note={`Medium at ${TEMP_MEDIUM_THRESHOLD}° · high at ${TEMP_HIGH_THRESHOLD}°`} icon={Thermometer} tone="temperature" />
            <MetricCard label="Humidity" value={String(readings.humidity)} unit="%" note="Displayed, not classified" icon={Droplets} tone="humidity" />
            <MetricCard label="Threat level" value={level} note={levelCopy.short} icon={LevelIcon} tone={`threat-${level.toLowerCase()}`} />
          </section>

          <div className="section-title-row overview-title-row">
            <div><span className="eyebrow"><Map size={13} /> LIVE MONITORING DASHBOARD</span><h2>Operational view</h2></div>
            <span className="update-state"><span /> INPUT-DRIVEN · NOT CONTINUOUS</span>
          </div>

          <section className="workspace-grid" aria-label="Map and sensor control panel">
            <ThreatMap latitude={latitude} longitude={longitude} level={level} />
            <SensorConsole
              readings={readings}
              latitude={latitude}
              longitude={longitude}
              level={level}
              onReadingChange={updateReading}
              onCoordinateChange={updateCoordinate}
              onResetLocation={() => {
                setLatitude(DEFAULT_LOCATION.latitude);
                setLongitude(DEFAULT_LOCATION.longitude);
              }}
            />
          </section>

          <section className="content-section" id="trends" aria-labelledby="trends-title">
            <div className="section-title-row">
              <div><span className="eyebrow"><BarChart3 size={13} /> SENSOR CHANGE HISTORY</span><h2 id="trends-title">Trend analysis</h2></div>
              <p className="section-side-note">Dashed markers show demonstration thresholds.</p>
            </div>
            <div className="chart-grid">
              <TrendChart
                title="Gas reading"
                subtitle="Signal concentration"
                metric="Gas"
                max={1000}
                unit="AU"
                events={events}
                thresholds={[{ level: 'MEDIUM', value: GAS_MEDIUM_THRESHOLD }, { level: 'HIGH', value: GAS_HIGH_THRESHOLD }]}
              />
              <TrendChart
                title="Temperature"
                subtitle="Ambient reading"
                metric="Temperature (°C)"
                max={100}
                unit="°C"
                events={events}
                thresholds={[{ level: 'MEDIUM', value: TEMP_MEDIUM_THRESHOLD }, { level: 'HIGH', value: TEMP_HIGH_THRESHOLD }]}
              />
              <TrendChart
                title="Humidity"
                subtitle="Environment reading"
                metric="Humidity (%)"
                max={100}
                unit="%"
                events={events}
              />
            </div>
            <p className="section-footnote">Charts show recorded simulated input changes only; they do not represent continuous sensor sampling.</p>
          </section>

          <section className="content-section" id="history" aria-labelledby="history-section-title">
            <div className="section-title-row">
              <div><span className="eyebrow"><ClipboardList size={13} /> SESSION RECORD</span><h2 id="history-section-title">Sensor event history</h2></div>
              <span className="section-side-note">Only the latest {MAX_HISTORY} events are kept.</span>
            </div>
            <EventHistory events={events} onClear={clearHistory} />
          </section>

          <section className="content-section" id="scenarios" aria-labelledby="scenarios-section-title">
            <div className="section-title-row">
              <div><span className="eyebrow"><FlaskConical size={13} /> LOGIC CHECKS</span><h2 id="scenarios-section-title">Scenario validation</h2></div>
              <span className="section-side-note">Boundary values · flame response · combinations</span>
            </div>
            <ScenarioTable />
          </section>

          <section className="content-section status-section" id="status" aria-labelledby="status-title">
            <div className="section-title-row">
              <div><span className="eyebrow"><Radio size={13} /> CONNECTIVITY</span><h2 id="status-title">System status</h2></div>
              <span className="section-side-note">Hardware integration not configured</span>
            </div>
            <div className="hardware-grid">
              <article className="panel hardware-card">
                <span className="hardware-icon"><Cpu size={17} /></span>
                <div className="hardware-copy"><span>HARDWARE NODE</span><strong>ESP32</strong><small><span className="hardware-dot" /> Not connected</small></div>
                <WifiOff size={15} className="hardware-offline-icon" />
              </article>
              <article className="panel hardware-card">
                <span className="hardware-icon"><Radio size={17} /></span>
                <div className="hardware-copy"><span>COMMUNICATION</span><strong>LoRa</strong><small><span className="hardware-dot" /> Not connected</small></div>
                <WifiOff size={15} className="hardware-offline-icon" />
              </article>
              <article className="panel hardware-card">
                <span className="hardware-icon"><Activity size={17} /></span>
                <div className="hardware-copy"><span>DATA INPUT</span><strong>Sensor source</strong><small className="simulated-source"><span className="hardware-dot" /> Simulated data</small></div>
                <span className="simulated-tag">SIM</span>
              </article>
            </div>
          </section>

          <footer className="page-footer">
            <div className="footer-brand"><BrandMark /><span>THREAT / ZONE</span></div>
            <p>Prototype only · Not for emergency response or real-world hazard prediction.</p>
            <a href="#overview">Back to top ↑</a>
          </footer>
        </div>
      </main>
    </div>
  );
}
