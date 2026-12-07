import { useId } from 'react';
import type { EventRecord } from '../lib/history';

type MetricKey = 'Gas' | 'Temperature (°C)' | 'Humidity (%)';

interface ThresholdLine {
  level: 'MEDIUM' | 'HIGH';
  value: number;
}

interface TrendChartProps {
  title: string;
  subtitle: string;
  metric: MetricKey;
  max: number;
  unit: string;
  events: readonly EventRecord[];
  samples?: readonly EventRecord[];
  thresholds?: ThresholdLine[];
}

const SVG_WIDTH = 540;
const SVG_HEIGHT = 230;
const PLOT = { left: 45, top: 19, width: 478, height: 169 };

function timeOf(timestamp: string): string {
  return timestamp.split(' ')[1]?.slice(0, 5) ?? timestamp;
}

export default function TrendChart({ title, subtitle, metric, max, unit, events, samples, thresholds = [] }: TrendChartProps) {
  const gradientId = useId().replaceAll(':', '');
  const series = samples ?? events;
  const isSampleSeries = samples !== undefined;
  const data = series.map((event) => ({
    value: event[metric] as number,
    timestamp: event.Timestamp,
  }));
  const points = data.map((point, index) => ({
    ...point,
    x: data.length < 2 ? PLOT.left + PLOT.width / 2 : PLOT.left + (index / (data.length - 1)) * PLOT.width,
    y: PLOT.top + PLOT.height - (point.value / max) * PLOT.height,
  }));

  let linePath = '';
  let areaPath = '';
  if (points.length > 0) {
    linePath = `M ${PLOT.left} ${points[0]!.y}`;
    points.forEach((point) => {
      linePath += ` H ${point.x} V ${point.y}`;
    });
    linePath += ` H ${PLOT.left + PLOT.width}`;
    areaPath = `${linePath} V ${PLOT.top + PLOT.height} H ${PLOT.left} Z`;
  }

  return (
    <article className="panel chart-panel">
      <div className="chart-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <span className="chart-unit">{unit}</span>
      </div>

      {points.length === 0 ? (
        <div className="chart-empty">{isSampleSeries ? 'Waiting for live DHT11 readings.' : 'Change a simulated sensor input to begin a trend.'}</div>
      ) : (
        <div className="chart-canvas">
          <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} role="img" aria-label={`${title} trend from ${points.length} recorded ${isSampleSeries ? 'sensor readings' : 'sensor changes'}`}>
            <defs>
              <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#d3ff6b" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#d3ff6b" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((ratio) => {
              const y = PLOT.top + PLOT.height * ratio;
              const value = Math.round(max * (1 - ratio));
              return (
                <g key={ratio}>
                  <line x1={PLOT.left} y1={y} x2={PLOT.left + PLOT.width} y2={y} className="chart-gridline" />
                  <text x={PLOT.left - 9} y={y + 3} textAnchor="end" className="chart-axis-label">{value}</text>
                </g>
              );
            })}
            {thresholds.map((threshold) => {
              const y = PLOT.top + PLOT.height - (threshold.value / max) * PLOT.height;
              return (
                <g key={threshold.level}>
                  <line x1={PLOT.left} y1={y} x2={PLOT.left + PLOT.width} y2={y} className={`threshold-line threshold-${threshold.level.toLowerCase()}`} />
                  <text x={PLOT.left + PLOT.width - 2} y={y - 5} textAnchor="end" className={`threshold-label threshold-label-${threshold.level.toLowerCase()}`}>
                    {threshold.value} · {threshold.level}
                  </text>
                </g>
              );
            })}
            {points.length > 1 && <path d={areaPath} fill={`url(#${gradientId})`} />}
            <path d={linePath} className="chart-series-line" />
            {points.map((point, index) => (
              <circle key={`${point.timestamp}-${index}`} cx={point.x} cy={point.y} r={points.length === 1 ? 5 : 3.5} className="chart-point">
                <title>{`${point.timestamp}: ${point.value} ${unit}`}</title>
              </circle>
            ))}
            <text x={PLOT.left} y={SVG_HEIGHT - 8} className="chart-axis-label">{timeOf(points[0]!.timestamp)}</text>
            <text x={PLOT.left + PLOT.width} y={SVG_HEIGHT - 8} textAnchor="end" className="chart-axis-label">{timeOf(points.at(-1)!.timestamp)}</text>
          </svg>
        </div>
      )}
      <div className="chart-footer">
        <span>{points.length} recorded {isSampleSeries ? (points.length === 1 ? 'reading' : 'readings') : (points.length === 1 ? 'change' : 'changes')}</span>
        <span>{isSampleSeries ? 'Live ESP32 · DHT11' : 'Local time · input changes only'}</span>
      </div>
    </article>
  );
}
