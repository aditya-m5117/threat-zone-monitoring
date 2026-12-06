import type { ThreatLevel } from './threatLogic';

export interface SensorReadings {
  gas: number;
  temperature: number;
  humidity: number;
  flame: boolean;
}

export type SensorKey = keyof SensorReadings;

export interface EventRecord {
  Timestamp: string;
  Gas: number;
  'Temperature (°C)': number;
  'Humidity (%)': number;
  Flame: 'Yes' | 'No';
  'Threat Level': ThreatLevel;
  'Data Source': string;
}

export function sensorSignature(readings: SensorReadings, level: ThreatLevel, source = 'Simulated'): string {
  return [readings.gas, readings.temperature, readings.humidity, readings.flame, level, source].join('|');
}

export function localTimestamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function createEvent(
  readings: SensorReadings,
  level: ThreatLevel,
  source = 'Simulated',
  date = new Date(),
): EventRecord {
  return {
    Timestamp: localTimestamp(date),
    Gas: readings.gas,
    'Temperature (°C)': readings.temperature,
    'Humidity (%)': readings.humidity,
    Flame: readings.flame ? 'Yes' : 'No',
    'Threat Level': level,
    'Data Source': source,
  };
}

function escapeCsv(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function eventsToCsv(events: readonly EventRecord[]): string {
  const headers: Array<keyof EventRecord> = [
    'Timestamp',
    'Gas',
    'Temperature (°C)',
    'Humidity (%)',
    'Flame',
    'Threat Level',
    'Data Source',
  ];
  return [
    headers.map(escapeCsv).join(','),
    ...events.map((event) => headers.map((header) => escapeCsv(event[header])).join(',')),
  ].join('\r\n');
}
