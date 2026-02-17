import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CONTENT_WORKFLOW_UPDATED_EVENT,
  getContentCatalog,
  getWorkflowHistory,
  requestStatusTransition
} from "../lib/contentWorkflow";
import { trackEvent } from "../lib/telemetry";

function AdminContentPage() {
  const [version, setVersion] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const onWorkflowUpdated = () => setVersion((value) => value + 1);
    window.addEventListener(CONTENT_WORKFLOW_UPDATED_EVENT, onWorkflowUpdated);
    return () => window.removeEventListener(CONTENT_WORKFLOW_UPDATED_EVENT, onWorkflowUpdated);
  }, []);

  const catalog = useMemo(() => getContentCatalog(), [version]);
  const history = useMemo(() => getWorkflowHistory(), [version]);

  const filteredItems = useMemo(
    () =>
      catalog.filter((item) => {
        if (statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }
        if (typeFilter !== "all" && item.contentType !== typeFilter) {
          return false;
        }
        return true;
      }),
    [catalog, statusFilter, typeFilter]
  );

  const applyTransition = (item, toStatus) => {
    try {
      requestStatusTransition({
        contentType: item.contentType,
        contentId: item.contentId,
        toStatus,
        actor: "admin",
        note: `UI transition to ${toStatus}`
      });
      setErrorMessage("");
      trackEvent("content_status_transitioned", {
        contentType: item.contentType,
        contentId: item.contentId,
        fromStatus: item.status,
        toStatus
      });
    } catch (error) {
      setErrorMessage(error?.message || "Unable to apply transition.");
    }
  };

  const renderActions = (item) => {
    if (item.status === "draft") {
      return (
        <button
          type="button"
          className="lab-action"
          onClick={() => applyTransition(item, "pending_review")}
        >
          Submit Review
        </button>
      );
    }

    if (item.status === "pending_review") {
      return (
        <div className="run-actions">
          <button
            type="button"
            className="lab-action"
            onClick={() => applyTransition(item, "published")}
          >
            Approve & Publish
          </button>
          <button
            type="button"
            className="lab-action"
            onClick={() => applyTransition(item, "draft")}
          >
            Return Draft
          </button>
        </div>
      );
    }

    if (item.status === "published") {
      return (
        <button
          type="button"
          className="lab-action"
          onClick={() => applyTransition(item, "archived")}
        >
          Archive
        </button>
      );
    }

    if (item.status === "archived") {
      return (
        <button
          type="button"
          className="lab-action"
          onClick={() => applyTransition(item, "draft")}
        >
          Restore Draft
        </button>
      );
    }

    return null;
  };

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Admin Content Workflow</h1>
      <p>Approval-ready status transitions for docs and runbooks.</p>
      {errorMessage ? <p className="copy-error">{errorMessage}</p> : null}
      <div className="module-link-list admin-nav-links">
        <Link className="route-link" to="/admin/content">Content</Link>
        <Link className="route-link" to="/admin/users">Users</Link>
        <Link className="route-link" to="/admin/roles">Roles</Link>
        <Link className="route-link" to="/admin/integrations">Integrations</Link>
        <Link className="route-link" to="/admin/analytics">Analytics</Link>
      </div>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Workflow Queue</h2>
          <div className="doc-filter-row">
            <label className="doc-filter-control">
              <span>Type</span>
              <select
                className="runbook-select"
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
              >
                <option value="all">All</option>
                <option value="doc">Docs</option>
                <option value="runbook">Runbooks</option>
              </select>
            </label>
            <label className="doc-filter-control">
              <span>Status</span>
              <select
                className="runbook-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All</option>
                <option value="draft">Draft</option>
                <option value="pending_review">Pending Review</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>

          <ul className="admin-content-list">
            {filteredItems.map((item) => (
              <li key={`${item.contentType}:${item.contentId}`}>
                <div>
                  <strong>{item.title}</strong>
                  <p className="inline-status">
                    {item.contentType} | {item.category} | {item.status}
                    {item.updatedBy ? ` | by ${item.updatedBy}` : ""}
                  </p>
                </div>
                <div className="run-actions">
                  {renderActions(item)}
                  <Link
                    className="route-link"
                    to={item.contentType === "doc" ? `/docs/${item.contentId}` : `/runbooks/${item.contentId}`}
                  >
                    Open
                  </Link>
                </div>
              </li>
            ))}
            {filteredItems.length === 0 ? (
              <li>No content items match this filter.</li>
            ) : null}
          </ul>
        </article>

        <article className="console-card">
          <h2>Transition History</h2>
          <ul className="admin-content-list">
            {history.slice(0, 20).map((entry) => (
              <li key={entry.id}>
                <div>
                  <strong>{entry.title}</strong>
                  <p className="inline-status">
                    {entry.contentType}/{entry.contentId} | {entry.fromStatus} {"->"} {entry.toStatus}
                  </p>
                </div>
                <span className="inline-status">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </li>
            ))}
            {history.length === 0 ? (
              <li>No transitions yet.</li>
            ) : null}
          </ul>
        </article>
      </div>
    </>
  );
}

export default AdminContentPage;
