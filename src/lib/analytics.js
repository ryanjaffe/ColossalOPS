import { getContentCatalog } from "./contentWorkflow";
import { readIntegrations } from "./integrations";
import { TELEMETRY_STORAGE_KEY } from "./telemetry";

const RUNBOOK_RUNS_STORAGE_KEY = "colossalops.runbookRuns.v1";

function readJsonObject(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function readTelemetryEvents() {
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

function resolveTimeWindowStart(timeWindow) {
  const now = Date.now();
  if (timeWindow === "24h") {
    return now - 24 * 60 * 60 * 1000;
  }
  if (timeWindow === "7d") {
    return now - 7 * 24 * 60 * 60 * 1000;
  }
  if (timeWindow === "30d") {
    return now - 30 * 24 * 60 * 60 * 1000;
  }
  return 0;
}

function filterEventsByWindow(events, timeWindow) {
  const threshold = resolveTimeWindowStart(timeWindow);
  if (threshold <= 0) {
    return events;
  }
  return events.filter((event) => {
    const timestamp = Date.parse(event.timestamp);
    return Number.isFinite(timestamp) && timestamp >= threshold;
  });
}

function filterEventsByCategory(events, category) {
  if (category === "all") {
    return events;
  }

  const byCategory = {
    learning: ["module_opened", "module_completed", "lab_branch_selected", "lab_export_copied"],
    runbooks: ["runbook_viewed", "runbook_run_started", "runbook_step_toggled", "runbook_evidence_linked"],
    content: ["content_status_transitioned", "doc_viewed"],
    admin: ["role_changed", "integration_health_checked"],
    command: ["command_bar_executed", "search_executed"]
  };

  const allowed = byCategory[category] ?? [];
  return events.filter((event) => allowed.includes(event.name));
}

function summarizeEventCounts(events) {
  return events.reduce((acc, event) => {
    acc[event.name] = (acc[event.name] ?? 0) + 1;
    return acc;
  }, {});
}

function topEvents(events, limit = 8) {
  const counts = summarizeEventCounts(events);
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

function getRunbookRunSummary() {
  const runs = Object.values(readJsonObject(RUNBOOK_RUNS_STORAGE_KEY));
  const completed = runs.filter((run) => run?.status === "completed").length;
  const inProgress = runs.filter((run) => run?.status === "in_progress").length;
  const notStarted = runs.filter((run) => run?.status === "not_started").length;
  return { total: runs.length, completed, inProgress, notStarted };
}

function getWorkflowSummary() {
  const catalog = getContentCatalog();
  return catalog.reduce(
    (acc, item) => {
      acc.total += 1;
      acc[item.status] = (acc[item.status] ?? 0) + 1;
      return acc;
    },
    { total: 0, draft: 0, pending_review: 0, published: 0, archived: 0 }
  );
}

function getIntegrationSummary() {
  const integrations = readIntegrations();
  const values = Object.values(integrations);
  return values.reduce(
    (acc, integration) => {
      acc.total += 1;
      acc[integration.health] = (acc[integration.health] ?? 0) + 1;
      if (integration.enabled) {
        acc.enabled += 1;
      }
      return acc;
    },
    { total: 0, enabled: 0, healthy: 0, degraded: 0, unknown: 0 }
  );
}

function getManagerMetrics({ timeWindow, category }) {
  const telemetry = readTelemetryEvents();
  const byWindow = filterEventsByWindow(telemetry, timeWindow);
  const filtered = filterEventsByCategory(byWindow, category);
  const counts = summarizeEventCounts(filtered);

  const moduleOpened = counts.module_opened ?? 0;
  const moduleCompleted = counts.module_completed ?? 0;

  const moduleCompletionRate =
    moduleOpened > 0 ? Math.round((moduleCompleted / moduleOpened) * 100) : 0;

  return {
    filteredEventCount: filtered.length,
    moduleOpened,
    moduleCompleted,
    moduleCompletionRate,
    labsExported: counts.lab_export_copied ?? 0,
    runbookRunsStarted: counts.runbook_run_started ?? 0,
    contentTransitions: counts.content_status_transitioned ?? 0,
    integrationChecks: counts.integration_health_checked ?? 0,
    searches: counts.search_executed ?? 0,
    commandsExecuted: counts.command_bar_executed ?? 0,
    topEvents: topEvents(filtered),
    runbookSummary: getRunbookRunSummary(),
    workflowSummary: getWorkflowSummary(),
    integrationSummary: getIntegrationSummary()
  };
}

export { getManagerMetrics };
