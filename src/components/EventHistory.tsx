import { Clock3, Download, Trash2 } from 'lucide-react';
import type { EventRecord } from '../lib/history';
import { eventsToCsv } from '../lib/history';

interface EventHistoryProps {
  events: readonly EventRecord[];
  onClear: () => void;
}

function downloadCsv(events: readonly EventRecord[]) {
  const blob = new Blob([`\uFEFF${eventsToCsv(events)}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'threat_zone_event_history.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function EventHistory({ events, onClear }: EventHistoryProps) {
  const newestFirst = [...events].reverse();

  return (
    <section className="panel history-panel" aria-labelledby="history-title">
      <div className="panel-heading history-heading">
        <div>
          <div className="eyebrow"><Clock3 size={13} /> SENSOR EVENT LOG</div>
          <h2 id="history-title">Event history</h2>
        </div>
        <div className="history-actions">
          <button type="button" className="button-secondary" onClick={() => downloadCsv(events)} disabled={events.length === 0}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="button-quiet" onClick={onClear} disabled={events.length === 0}>
            <Trash2 size={14} /> Clear
          </button>
        </div>
      </div>
      <div className="history-meta"><span>{events.length} {events.length === 1 ? 'event' : 'events'} recorded</span><span>Newest first · latest 500 retained · local clock</span></div>

      {newestFirst.length === 0 ? (
        <div className="history-empty">
          <span className="empty-icon"><Clock3 size={18} /></span>
          <strong>No events recorded yet.</strong>
          <span>Change a simulated sensor input to create the next event.</span>
        </div>
      ) : (
        <div className="table-scroll history-table-scroll">
          <table className="data-table history-table">
            <thead>
              <tr>
                <th scope="col">Timestamp</th>
                <th scope="col">Gas</th>
                <th scope="col">Temp °C</th>
                <th scope="col">Humidity</th>
                <th scope="col">Flame</th>
                <th scope="col">Threat level</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {newestFirst.map((event, index) => (
                <tr key={`${event.Timestamp}-${index}`}>
                  <td className="timestamp-cell">{event.Timestamp}</td>
                  <td>{event.Gas}</td>
                  <td>{event['Temperature (°C)']}</td>
                  <td>{event['Humidity (%)']}%</td>
                  <td>{event.Flame}</td>
                  <td><span className={`level-cell level-${event['Threat Level'].toLowerCase()}`}>{event['Threat Level']}</span></td>
                  <td><span className="source-badge"><span />{event['Data Source']}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="history-footnote">An event is added only when gas, temperature, humidity, flame, or threat classification changes. Clearing the log will not re-add the unchanged current reading.</p>
    </section>
  );
}
