import { CheckCircle2, FlaskConical, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { runScenarios } from '../lib/threatLogic';

export default function ScenarioTable() {
  const results = useMemo(() => runScenarios(), []);
  const passed = results.filter((row) => row.Result === 'PASS').length;
  const allPassed = passed === results.length;

  return (
    <section className="panel scenario-panel" aria-labelledby="scenario-title">
      <div className="panel-heading scenario-heading">
        <div>
          <div className="eyebrow"><FlaskConical size={13} /> RULE VALIDATION</div>
          <h2 id="scenario-title">Scenario tests</h2>
        </div>
        <div className={`scenario-summary ${allPassed ? 'summary-pass' : 'summary-fail'}`}>
          {allPassed ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
          <strong>{passed} / {results.length}</strong>
          <span>{allPassed ? 'ALL PASS' : `${results.length - passed} FAILED`}</span>
        </div>
      </div>
      <p className="section-intro">Each case runs through the same classifier as the live dashboard. Expected results are independently specified.</p>
      <div className="table-scroll scenario-table-scroll">
        <table className="data-table scenario-table">
          <thead>
            <tr>
              <th scope="col">Group</th>
              <th scope="col">Scenario</th>
              <th scope="col">Gas</th>
              <th scope="col">Temp °C</th>
              <th scope="col">Flame</th>
              <th scope="col">Expected</th>
              <th scope="col">Actual</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row, index) => (
              <tr key={`${row.Group}-${row.Scenario}-${index}`}>
                <td><span className="group-pill">{row.Group}</span></td>
                <td className="scenario-name">{row.Scenario}</td>
                <td>{row.Gas}</td>
                <td>{row['Temperature (°C)']}</td>
                <td>{row.Flame ? 'Yes' : 'No'}</td>
                <td><span className={`level-cell level-${row.Expected.toLowerCase()}`}>{row.Expected}</span></td>
                <td><span className={`level-cell level-${row.Actual.toLowerCase()}`}>{row.Actual}</span></td>
                <td><span className={`result-pill result-${row.Result.toLowerCase()}`}>{row.Result === 'PASS' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}{row.Result}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="scenario-note"><span className="note-mark">i</span> These tests verify demonstration rules only—not real-world hazard thresholds or distances.</div>
    </section>
  );
}
