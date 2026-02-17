const INTEGRATIONS_STORAGE_KEY = "colossalops.integrations.v1";

const DEFAULT_INTEGRATIONS = {
  psa: {
    provider: "ConnectWise PSA",
    enabled: false,
    baseUrl: "",
    tenantId: "",
    apiKeyRef: "",
    health: "unknown",
    lastCheckedAt: ""
  },
  rmm: {
    provider: "NinjaRMM",
    enabled: false,
    baseUrl: "",
    tenantId: "",
    apiKeyRef: "",
    health: "unknown",
    lastCheckedAt: ""
  },
  m365: {
    provider: "Microsoft 365 Health",
    enabled: false,
    baseUrl: "https://graph.microsoft.com",
    tenantId: "",
    apiKeyRef: "",
    health: "unknown",
    lastCheckedAt: ""
  }
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_INTEGRATIONS));
}

function readIntegrations() {
  try {
    const raw = window.localStorage.getItem(INTEGRATIONS_STORAGE_KEY);
    if (!raw) {
      return cloneDefaults();
    }

    const parsed = JSON.parse(raw);
    return {
      psa: { ...DEFAULT_INTEGRATIONS.psa, ...(parsed?.psa ?? {}) },
      rmm: { ...DEFAULT_INTEGRATIONS.rmm, ...(parsed?.rmm ?? {}) },
      m365: { ...DEFAULT_INTEGRATIONS.m365, ...(parsed?.m365 ?? {}) }
    };
  } catch {
    return cloneDefaults();
  }
}

function writeIntegrations(state) {
  window.localStorage.setItem(INTEGRATIONS_STORAGE_KEY, JSON.stringify(state));
}

function updateIntegration(kind, patch) {
  const next = readIntegrations();
  if (!next[kind]) {
    throw new Error(`Unknown integration type: ${kind}`);
  }

  next[kind] = {
    ...next[kind],
    ...patch
  };
  writeIntegrations(next);
  return next[kind];
}

function simulateHealthCheck(kind) {
  const current = readIntegrations();
  const target = current[kind];
  if (!target) {
    throw new Error(`Unknown integration type: ${kind}`);
  }

  const hasRequired = Boolean(target.enabled && target.baseUrl && target.tenantId && target.apiKeyRef);
  const nextHealth = hasRequired ? "healthy" : target.enabled ? "degraded" : "unknown";
  const updated = updateIntegration(kind, {
    health: nextHealth,
    lastCheckedAt: new Date().toISOString()
  });
  return updated;
}

export { readIntegrations, simulateHealthCheck, updateIntegration };
