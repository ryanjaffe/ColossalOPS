import React, { useEffect, useMemo, useState } from "react";
import { TELEMETRY_STORAGE_KEY } from "../lib/telemetry";

function readEvents() {
  try {
    const raw = window.localStorage.getItem(TELEMETRY_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatPayload(payload) {
  try {
    return JSON.stringify(payload);
  } catch {
    return "{}";
  }
}

function TelemetryDebugPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    setEvents(readEvents());

    const onTelemetry = () => {
      setEvents(readEvents());
    };

    window.addEventListener("colossalops:telemetry", onTelemetry);
    return () => window.removeEventListener("colossalops:telemetry", onTelemetry);
  }, []);

  const recent = useMemo(() => [...events].slice(-12).reverse(), [events]);

  return (
    <aside className={`telemetry-debug ${isOpen ? "is-open" : ""}`} aria-label="Telemetry Debug Panel">
      <button
        type="button"
        className="telemetry-toggle"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
      >
        Telemetry ({events.length})
      </button>

      {isOpen ? (
        <div className="telemetry-body">
          <div className="telemetry-actions">
            <button
              type="button"
              className="telemetry-action"
              onClick={() => {
                window.localStorage.removeItem(TELEMETRY_STORAGE_KEY);
                setEvents([]);
              }}
            >
              Clear
            </button>
          </div>

          <ul className="telemetry-list">
            {recent.length === 0 ? (
              <li>No events yet.</li>
            ) : (
              recent.map((event, index) => (
                <li key={`${event.timestamp}-${event.name}-${index}`}>
                  <strong>{event.name}</strong>
                  <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
                  <code>{formatPayload(event.payload)}</code>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}

export default TelemetryDebugPanel;
