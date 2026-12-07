import { useEffect, useRef, useState } from 'react';

interface SerialPortLike {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
}

interface WebSerialApi {
  requestPort(): Promise<SerialPortLike>;
  getPorts?(): Promise<SerialPortLike[]>;
}

type NavigatorWithSerial = Navigator & { serial?: WebSerialApi };

interface DhtReading {
  temperature: number;
  humidity: number;
}

interface SerialConnectionProps {
  onReading: (reading: DhtReading) => void;
  onConnectionChange: (connected: boolean) => void;
}

function parseDhtCsv(line: string): DhtReading | null {
  const fields = line.split(',').map((field) => field.trim());
  if (fields.length >= 3 && fields[0]?.toLowerCase() === 'time_ms') return null;

  if (fields.length >= 3) {
    const timestamp = Number(fields[0]);
    const temperature = Number(fields[1]);
    const humidity = Number(fields[2]);
    if (Number.isFinite(timestamp) && Number.isFinite(temperature) && Number.isFinite(humidity) && humidity >= 0 && humidity <= 100) {
      return { temperature, humidity };
    }
  }

  const labeled = line.match(/temperature\s*:\s*(-?\d+(?:\.\d+)?).*humidity\s*:\s*(\d+(?:\.\d+)?)/i);
  if (!labeled) return null;
  const temperature = Number(labeled[1]);
  const humidity = Number(labeled[2]);
  if (!Number.isFinite(temperature) || !Number.isFinite(humidity) || humidity < 0 || humidity > 100) return null;
  return { temperature, humidity };
}

export default function SerialConnection({ onReading, onConnectionChange }: SerialConnectionProps) {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [lastReading, setLastReading] = useState<DhtReading | null>(null);
  const [lastReadTime, setLastReadTime] = useState('');
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const portRef = useRef<SerialPortLike | null>(null);
  const stopRequestedRef = useRef(false);
  const callbacksRef = useRef({ onReading, onConnectionChange });
  callbacksRef.current = { onReading, onConnectionChange };
  const serialSupported = Boolean((navigator as NavigatorWithSerial).serial);

  async function streamPort(port: SerialPortLike) {
    portRef.current = port;
    try {
      await port.open({ baudRate: 115200 });

      if (!port.readable) throw new Error('The selected serial port is not readable.');
      const reader = port.readable.getReader();
      readerRef.current = reader;
      setConnected(true);
      setConnecting(false);
      callbacksRef.current.onConnectionChange(true);

      const decoder = new TextDecoder();
      let buffer = '';

      while (!stopRequestedRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex = buffer.indexOf('\n');
        while (newlineIndex >= 0) {
          const line = buffer.slice(0, newlineIndex).trim();
          buffer = buffer.slice(newlineIndex + 1);
          if (line) {
            const reading = parseDhtCsv(line);
            if (reading) {
              setLastReading(reading);
              setLastReadTime(new Date().toLocaleTimeString());
              setError('');
              callbacksRef.current.onReading(reading);
            } else if (/error/i.test(line)) {
              setError('The ESP32 reported a sensor read error. Check the DHT11 connection.');
            }
          }
          newlineIndex = buffer.indexOf('\n');
        }
      }
    } catch (caught) {
      if (!stopRequestedRef.current) {
        const message = caught instanceof Error ? caught.message : 'Could not read the ESP32 serial stream.';
        const errorName = caught instanceof DOMException ? caught.name : '';
        if (errorName === 'NotFoundError' || message === 'No port selected.') {
          setError('No serial port was selected.');
        } else if (/device has been lost|device was disconnected|networkerror/i.test(message)) {
          setError('ESP32 disconnected. Reconnect the USB cable, then click Connect ESP32.');
        } else {
          setError(message);
        }
      }
    } finally {
      const reader = readerRef.current;
      readerRef.current = null;
      try {
        reader?.releaseLock();
      } catch {
        // The stream may already have released its lock after a device disconnect.
      }

      const activePort = portRef.current ?? port;
      portRef.current = null;
      try {
        await activePort?.close();
      } catch {
        // The port can already be closed when the USB device is unplugged.
      }

      setConnected(false);
      setConnecting(false);
      callbacksRef.current.onConnectionChange(false);
    }
  }

  async function connect() {
    const serial = (navigator as NavigatorWithSerial).serial;
    if (!serial) {
      setError('Web Serial is unavailable. Open this page in Chrome or Edge over HTTPS or localhost.');
      return;
    }

    setError('');
    setConnecting(true);
    stopRequestedRef.current = false;

    try {
      // Keep this request directly in the button action so the browser can show its port picker.
      const port = await serial.requestPort();
      await streamPort(port);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Could not open the ESP32 serial port.';
      setError(message);
      setConnecting(false);
    }
  }

  async function disconnect() {
    stopRequestedRef.current = true;
    try {
      await readerRef.current?.cancel();
    } catch {
      // The read loop will also finish when the device is unplugged.
    }
  }

  useEffect(() => {
    let cancelled = false;
    const serial = (navigator as NavigatorWithSerial).serial;

    async function reconnectAuthorizedPort() {
      if (!serial?.getPorts) return;

      try {
        const ports = await serial.getPorts();
        // Auto-select only when this origin has exactly one previously approved device.
        if (cancelled || ports.length !== 1) return;
        setError('');
        setConnecting(true);
        stopRequestedRef.current = false;
        void streamPort(ports[0]);
      } catch {
        if (!cancelled) setError('Could not reconnect automatically. Click Connect ESP32 to select the device.');
      }
    }

    void reconnectAuthorizedPort();
    return () => {
      cancelled = true;
      stopRequestedRef.current = true;
      void readerRef.current?.cancel().catch(() => undefined);
    };
  }, []);

  return (
    <section className="serial-control" aria-label="ESP32 USB serial connection">
      <div className="serial-control-heading">
        <div>
          <strong>ESP32 · DHT11</strong>
          <span>{connected ? 'USB serial connected · 115200 baud' : 'USB serial · 115200 baud'}</span>
        </div>
        <button
          type="button"
          className="button-secondary"
          onClick={connected ? disconnect : connect}
          disabled={connecting || (!serialSupported && !connected)}
        >
          {connecting ? 'Connecting…' : connected ? 'Disconnect' : 'Connect ESP32'}
        </button>
      </div>
      <p className="serial-control-note">Close Arduino Serial Monitor before connecting. Keep the sketch running at 115200 baud.</p>
      {lastReading && (
        <p className="serial-reading-note">
          Last row {lastReadTime}: {lastReading.temperature.toFixed(2)}°C · {lastReading.humidity.toFixed(2)}% RH
        </p>
      )}
      {error && <p className="serial-error" role="status">{error}</p>}
      {!serialSupported && <p className="serial-error" role="status">Web Serial is unavailable in this browser.</p>}
    </section>
  );
}
