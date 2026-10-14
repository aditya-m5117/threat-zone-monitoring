export const GAS_MEDIUM_THRESHOLD = 400;
export const GAS_HIGH_THRESHOLD = 700;
export const TEMP_MEDIUM_THRESHOLD = 50;
export const TEMP_HIGH_THRESHOLD = 70;

export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Scenario {
  Group: string;
  Scenario: string;
  Gas: number;
  'Temperature (°C)': number;
  Flame: boolean;
  Expected: ThreatLevel;
}

export interface ScenarioResult extends Scenario {
  Actual: ThreatLevel;
  Result: 'PASS' | 'FAIL';
}

export function classifyThreat(gas: number, temperature: number, flame: boolean): ThreatLevel {
  if (flame || gas >= GAS_HIGH_THRESHOLD || temperature >= TEMP_HIGH_THRESHOLD) {
    return 'HIGH';
  }
  if (gas >= GAS_MEDIUM_THRESHOLD || temperature >= TEMP_MEDIUM_THRESHOLD) {
    return 'MEDIUM';
  }
  return 'LOW';
}

const caseRow = (
  Group: string,
  Scenario: string,
  Gas: number,
  temperature: number,
  Flame: boolean,
  Expected: ThreatLevel,
): Scenario => ({ Group, Scenario, Gas, 'Temperature (°C)': temperature, Flame, Expected });

// Expected values are typed independently of classifyThreat so these cases can catch rule regressions.
export const SCENARIOS: Scenario[] = [
  caseRow('Baseline', 'Normal conditions', 250, 30, false, 'LOW'),

  caseRow('Gas 400', 'Gas just below MEDIUM (399)', 399, 30, false, 'LOW'),
  caseRow('Gas 400', 'Gas exactly at MEDIUM (400)', 400, 30, false, 'MEDIUM'),
  caseRow('Gas 400', 'Gas just above MEDIUM (401)', 401, 30, false, 'MEDIUM'),

  caseRow('Gas 700', 'Gas just below HIGH (699)', 699, 30, false, 'MEDIUM'),
  caseRow('Gas 700', 'Gas exactly at HIGH (700)', 700, 30, false, 'HIGH'),
  caseRow('Gas 700', 'Gas just above HIGH (701)', 701, 30, false, 'HIGH'),

  caseRow('Temp 50', 'Temp just below MEDIUM (49)', 250, 49, false, 'LOW'),
  caseRow('Temp 50', 'Temp exactly at MEDIUM (50)', 250, 50, false, 'MEDIUM'),
  caseRow('Temp 50', 'Temp just above MEDIUM (51)', 250, 51, false, 'MEDIUM'),

  caseRow('Temp 70', 'Temp just below HIGH (69)', 250, 69, false, 'MEDIUM'),
  caseRow('Temp 70', 'Temp exactly at HIGH (70)', 250, 70, false, 'HIGH'),
  caseRow('Temp 70', 'Temp just above HIGH (71)', 250, 71, false, 'HIGH'),

  caseRow('Flame', 'Flame off (baseline readings)', 250, 30, false, 'LOW'),
  caseRow('Flame', 'Flame on (baseline readings)', 250, 30, true, 'HIGH'),
  caseRow('Flame', 'Flame on, all other readings at minimum', 0, 0, true, 'HIGH'),

  caseRow('Combined', 'Gas and temp both just below MEDIUM', 399, 49, false, 'LOW'),
  caseRow('Combined', 'Gas and temp both exactly at MEDIUM', 400, 50, false, 'MEDIUM'),
  caseRow('Combined', 'Gas and temp both just below HIGH', 699, 69, false, 'MEDIUM'),
  caseRow('Combined', 'Temp at HIGH, gas only MEDIUM', 450, 70, false, 'HIGH'),
  caseRow('Combined', 'Flame on with temp at MEDIUM', 250, 50, true, 'HIGH'),

  caseRow('Extremes', 'All sensors at minimum', 0, 0, false, 'LOW'),
  caseRow('Extremes', 'All sensors at maximum', 1000, 100, true, 'HIGH'),
];

export function runScenarios(scenarios: readonly Scenario[] = SCENARIOS): ScenarioResult[] {
  return scenarios.map((scenario) => {
    const Actual = classifyThreat(
      scenario.Gas,
      scenario['Temperature (°C)'],
      scenario.Flame,
    );
    return {
      ...scenario,
      Actual,
      Result: Actual === scenario.Expected ? 'PASS' : 'FAIL',
    };
  });
}
