import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { readIntegrations, simulateHealthCheck, updateIntegration } from "../lib/integrations";
import { trackEvent } from "../lib/telemetry";

const INTEGRATION_KEYS = ["psa", "rmm", "m365"];

function formatCheckTime(value) {
  if (!value) {
    return "never";
  }
  return new Date(value).toLocaleTimeString();
}

function AdminIntegrationsPage() {
  const [version, setVersion] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const integrations = useMemo(() => readIntegrations(), [version]);

  const persistField = (kind, field, value) => {
    try {
      updateIntegration(kind, { [field]: value });
      setVersion((v) => v + 1);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error?.message || "Unable to update integration.");
    }
  };

  const runHealthCheck = (kind) => {
    try {
      const updated = simulateHealthCheck(kind);
      setVersion((v) => v + 1);
      setErrorMessage("");
      trackEvent("integration_health_checked", {
        integration: kind,
        health: updated.health
      });
    } catch (error) {
      setErrorMessage(error?.message || "Health check failed.");
    }
  };

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Admin Integrations</h1>
      <p>Provider configuration stubs and health checks for external systems.</p>
      {errorMessage ? <p className="copy-error">{errorMessage}</p> : null}
      <div className="module-link-list admin-nav-links">
        <Link className="route-link" to="/admin/content">Content</Link>
        <Link className="route-link" to="/admin/users">Users</Link>
        <Link className="route-link" to="/admin/roles">Roles</Link>
        <Link className="route-link" to="/admin/integrations">Integrations</Link>
        <Link className="route-link" to="/admin/analytics">Analytics</Link>
      </div>

      <div className="workspace-cards">
        {INTEGRATION_KEYS.map((kind) => {
          const config = integrations[kind];
          return (
            <article key={kind} className="console-card">
              <h2>{config.provider}</h2>
              <p className="inline-status">
                Health: <span className={`search-facet integration-health ${config.health}`}>{config.health}</span>
                {" "} | Last check: {formatCheckTime(config.lastCheckedAt)}
              </p>

              <div className="integration-form-grid">
                <label className="doc-filter-control">
                  <span>Enabled</span>
                  <input
                    type="checkbox"
                    checked={Boolean(config.enabled)}
                    onChange={(event) => persistField(kind, "enabled", event.target.checked)}
                  />
                </label>
                <label className="doc-filter-control">
                  <span>Base URL</span>
                  <input
                    className="lab-input"
                    type="text"
                    value={config.baseUrl}
                    onChange={(event) => persistField(kind, "baseUrl", event.target.value)}
                    placeholder="https://example.vendor.com"
                  />
                </label>
                <label className="doc-filter-control">
                  <span>Tenant ID</span>
                  <input
                    className="lab-input"
                    type="text"
                    value={config.tenantId}
                    onChange={(event) => persistField(kind, "tenantId", event.target.value)}
                    placeholder="tenant-id"
                  />
                </label>
                <label className="doc-filter-control">
                  <span>API Key Reference</span>
                  <input
                    className="lab-input"
                    type="text"
                    value={config.apiKeyRef}
                    onChange={(event) => persistField(kind, "apiKeyRef", event.target.value)}
                    placeholder="secret://vault/path"
                  />
                </label>
              </div>

              <div className="run-actions">
                <button type="button" className="lab-action" onClick={() => runHealthCheck(kind)}>
                  Check Health
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default AdminIntegrationsPage;
