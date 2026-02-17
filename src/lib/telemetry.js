export const TELEMETRY_STORAGE_KEY = "colossalops.telemetry.v1";
const MAX_EVENTS = 200;

function readEventQueue() {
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

function writeEventQueue(events) {
  try {
    window.localStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(events));
  } catch {
    // Ignore telemetry persistence errors.
  }
}

export function trackEvent(name, payload = {}) {
  const event = {
    name,
    payload,
    timestamp: new Date().toISOString(),
    path: window.location.pathname,
    hash: window.location.hash
  };

  const queue = readEventQueue();
  queue.push(event);
  writeEventQueue(queue.slice(-MAX_EVENTS));

  window.dispatchEvent(new CustomEvent("colossalops:telemetry", { detail: event }));
}
