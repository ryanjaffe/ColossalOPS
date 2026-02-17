import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getManagerMetrics } from "../lib/analytics";

function AdminAnalyticsPage() {
  const [timeWindow, setTimeWindow] = useState("7d");
  const [category, setCategory] = useState("all");

  const metrics = useMemo(
    () => getManagerMetrics({ timeWindow, category }),
    [category, timeWindow]
  );

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Admin Analytics</h1>
      <p>Manager-facing activity and adoption metrics with basic filters.</p>
      <div className="module-link-list admin-nav-links">
        <Link className="route-link" to="/admin/content">Content</Link>
        <Link className="route-link" to="/admin/users">Users</Link>
        <Link className="route-link" to="/admin/roles">Roles</Link>
        <Link className="route-link" to="/admin/integrations">Integrations</Link>
        <Link className="route-link" to="/admin/analytics">Analytics</Link>
      </div>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Filters</h2>
          <div className="doc-filter-row">
            <label className="doc-filter-control">
              <span>Time Window</span>
              <select
                className="runbook-select"
                value={timeWindow}
                onChange={(event) => setTimeWindow(event.target.value)}
              >
                <option value="24h">Last 24h</option>
                <option value="7d">Last 7d</option>
                <option value="30d">Last 30d</option>
                <option value="all">All time</option>
              </select>
            </label>
            <label className="doc-filter-control">
              <span>Category</span>
              <select
                className="runbook-select"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">All</option>
                <option value="learning">Learning</option>
                <option value="runbooks">Runbooks</option>
                <option value="content">Content</option>
                <option value="admin">Admin</option>
                <option value="command">Command/Search</option>
              </select>
            </label>
          </div>
          <p className="inline-status">Filtered events: {metrics.filteredEventCount}</p>
        </article>

        <article className="console-card">
          <h2>Core KPIs</h2>
          <ul className="admin-content-list">
            <li><span>Module Opens</span><strong>{metrics.moduleOpened}</strong></li>
            <li><span>Module Completions</span><strong>{metrics.moduleCompleted}</strong></li>
            <li><span>Completion Rate</span><strong>{metrics.moduleCompletionRate}%</strong></li>
            <li><span>Lab Exports</span><strong>{metrics.labsExported}</strong></li>
            <li><span>Runbook Runs Started</span><strong>{metrics.runbookRunsStarted}</strong></li>
            <li><span>Content Transitions</span><strong>{metrics.contentTransitions}</strong></li>
            <li><span>Integration Checks</span><strong>{metrics.integrationChecks}</strong></li>
            <li><span>Commands Executed</span><strong>{metrics.commandsExecuted}</strong></li>
            <li><span>Searches</span><strong>{metrics.searches}</strong></li>
          </ul>
        </article>

        <article className="console-card">
          <h2>Runbook State</h2>
          <ul className="admin-content-list">
            <li><span>Total</span><strong>{metrics.runbookSummary.total}</strong></li>
            <li><span>Completed</span><strong>{metrics.runbookSummary.completed}</strong></li>
            <li><span>In Progress</span><strong>{metrics.runbookSummary.inProgress}</strong></li>
            <li><span>Not Started</span><strong>{metrics.runbookSummary.notStarted}</strong></li>
          </ul>
        </article>

        <article className="console-card">
          <h2>Content Status Mix</h2>
          <ul className="admin-content-list">
            <li><span>Total</span><strong>{metrics.workflowSummary.total}</strong></li>
            <li><span>Draft</span><strong>{metrics.workflowSummary.draft}</strong></li>
            <li><span>Pending Review</span><strong>{metrics.workflowSummary.pending_review}</strong></li>
            <li><span>Published</span><strong>{metrics.workflowSummary.published}</strong></li>
            <li><span>Archived</span><strong>{metrics.workflowSummary.archived}</strong></li>
          </ul>
        </article>

        <article className="console-card">
          <h2>Integration Health Mix</h2>
          <ul className="admin-content-list">
            <li><span>Total</span><strong>{metrics.integrationSummary.total}</strong></li>
            <li><span>Enabled</span><strong>{metrics.integrationSummary.enabled}</strong></li>
            <li><span>Healthy</span><strong>{metrics.integrationSummary.healthy}</strong></li>
            <li><span>Degraded</span><strong>{metrics.integrationSummary.degraded}</strong></li>
            <li><span>Unknown</span><strong>{metrics.integrationSummary.unknown}</strong></li>
          </ul>
        </article>

        <article className="console-card">
          <h2>Top Events</h2>
          <ul className="admin-content-list">
            {metrics.topEvents.map((event) => (
              <li key={event.name}>
                <span>{event.name}</span>
                <strong>{event.count}</strong>
              </li>
            ))}
            {metrics.topEvents.length === 0 ? (
              <li>No events in selected filter window.</li>
            ) : null}
          </ul>
        </article>
      </div>
    </>
  );
}

export default AdminAnalyticsPage;
