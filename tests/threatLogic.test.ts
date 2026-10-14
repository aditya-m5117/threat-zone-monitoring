import { describe, expect, it } from 'vitest';
import {
  SCENARIOS,
  classifyThreat,
  runScenarios,
  type ThreatLevel,
} from '../src/lib/threatLogic';

const LEVEL_RANK: Record<ThreatLevel, number> = { LOW: 0, MEDIUM: 1, HIGH: 2 };

describe('independent threshold boundaries', () => {
  const cases: Array<[number, number, boolean, ThreatLevel]> = [
    [399, 30, false, 'LOW'],
    [400, 30, false, 'MEDIUM'],
    [401, 30, false, 'MEDIUM'],
    [699, 30, false, 'MEDIUM'],
    [700, 30, false, 'HIGH'],
    [701, 30, false, 'HIGH'],
    [250, 49, false, 'LOW'],
    [250, 50, false, 'MEDIUM'],
    [250, 51, false, 'MEDIUM'],
    [250, 69, false, 'MEDIUM'],
    [250, 70, false, 'HIGH'],
    [250, 71, false, 'HIGH'],
    [250, 30, false, 'LOW'],
    [250, 30, true, 'HIGH'],
    [0, 0, true, 'HIGH'],
    [399.9, 49.9, false, 'LOW'],
    [699.9, 69.9, false, 'MEDIUM'],
  ];

  it.each(cases)('classifies gas=%s, temperature=%s, flame=%s as %s', (gas, temperature, flame, expected) => {
    expect(classifyThreat(gas, temperature, flame)).toBe(expected);
  });
});

describe('scenario table', () => {
  it('contains and passes all 23 hand-expected source scenarios', () => {
    const results = runScenarios();
    expect(results).toHaveLength(23);
    expect(results.every((row) => row.Actual === row.Expected && row.Result === 'PASS')).toBe(true);
  });

  it('covers all threshold-adjacent values and both flame states', () => {
    const gasValues = new Set(SCENARIOS.map((scenario) => scenario.Gas));
    const temperatureValues = new Set(SCENARIOS.map((scenario) => scenario['Temperature (°C)']));
    const flameValues = new Set(SCENARIOS.map((scenario) => scenario.Flame));
    [399, 400, 401, 699, 700, 701].forEach((value) => expect(gasValues.has(value)).toBe(true));
    [49, 50, 51, 69, 70, 71].forEach((value) => expect(temperatureValues.has(value)).toBe(true));
    expect(flameValues.has(true)).toBe(true);
    expect(flameValues.has(false)).toBe(true);
  });

  it('reports a deliberately wrong hand expectation as FAIL', () => {
    const badCase = [{
      Group: 'Test',
      Scenario: 'bad',
      Gas: 250,
      'Temperature (°C)': 30,
      Flame: false,
      Expected: 'HIGH' as ThreatLevel,
    }];
    expect(runScenarios(badCase)[0]?.Result).toBe('FAIL');
  });
});

describe('classification properties', () => {
  it('returns only valid labels throughout the sensor ranges', () => {
    for (let gas = 0; gas <= 1000; gas += 10) {
      for (let temperature = 0; temperature <= 100; temperature += 5) {
        for (const flame of [false, true]) {
          expect(['LOW', 'MEDIUM', 'HIGH']).toContain(classifyThreat(gas, temperature, flame));
        }
      }
    }
  });

  it('treats any detected flame as HIGH', () => {
    for (let gas = 0; gas <= 1000; gas += 50) {
      for (let temperature = 0; temperature <= 100; temperature += 10) {
        expect(classifyThreat(gas, temperature, true)).toBe('HIGH');
      }
    }
  });

  it('never lowers severity when gas increases', () => {
    for (const temperature of [0, 30, 49, 50, 69, 70, 100]) {
      for (const flame of [false, true]) {
        const ranks = Array.from({ length: 1001 }, (_, gas) => LEVEL_RANK[classifyThreat(gas, temperature, flame)]);
        expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
      }
    }
  });

  it('never lowers severity when temperature increases', () => {
    for (const gas of [0, 250, 399, 400, 699, 700, 1000]) {
      for (const flame of [false, true]) {
        const ranks = Array.from({ length: 101 }, (_, temperature) => LEVEL_RANK[classifyThreat(gas, temperature, flame)]);
        expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
      }
    }
  });
});
