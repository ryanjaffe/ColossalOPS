import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getDefaultRunbookId,
  getRunbookById
} from "../content/runbooksContent";
import {
  CONTENT_WORKFLOW_UPDATED_EVENT,
  getRunbooksWithWorkflow
} from "../lib/contentWorkflow";
import { trackEvent } from "../lib/telemetry";

function normalizeValue(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function RunbooksPage() {
  const { runbookId } = useParams();
  const [workflowVersion, setWorkflowVersion] = useState(0);
  const runbooks = useMemo(() => getRunbooksWithWorkflow(), [workflowVersion]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const resolvedRunbookId = runbookId ?? getDefaultRunbookId();

  const categories = useMemo(
    () => Array.from(new Set(runbooks.map((runbook) => runbook.category))).sort(),
    [runbooks]
  );
  const tags = useMemo(
    () => Array.from(new Set(runbooks.flatMap((runbook) => runbook.tags))).sort(),
    [runbooks]
  );

  const filteredRunbooks = useMemo(() => {
    const normalizedQuery = normalizeValue(query);
    return runbooks.filter((runbook) => {
      if (statusFilter !== "all" && runbook.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && runbook.category !== categoryFilter) {
        return false;
      }
      if (tagFilter !== "all" && !runbook.tags.includes(tagFilter)) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = normalizeValue(
        `${runbook.title} ${runbook.summary} ${runbook.category} ${runbook.tags.join(" ")}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [categoryFilter, query, runbooks, statusFilter, tagFilter]);

  const activeRunbook = useMemo(() => {
    const requested = getRunbookById(resolvedRunbookId);
    if (requested && filteredRunbooks.some((runbook) => runbook.id === requested.id)) {
      return requested;
    }
    return filteredRunbooks[0] ?? null;
  }, [filteredRunbooks, resolvedRunbookId]);

  useEffect(() => {
    const onWorkflowUpdated = () => setWorkflowVersion((value) => value + 1);
    window.addEventListener(CONTENT_WORKFLOW_UPDATED_EVENT, onWorkflowUpdated);
    return () => window.removeEventListener(CONTENT_WORKFLOW_UPDATED_EVENT, onWorkflowUpdated);
  }, []);

  useEffect(() => {
    if (!activeRunbook) {
      return;
    }
    trackEvent("runbook_viewed", {
      runbookId: activeRunbook.id,
      status: activeRunbook.status,
      category: activeRunbook.category
    });
  }, [activeRunbook]);

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Runbooks</h1>
      <p>Operational playbooks for repeatable incident handling.</p>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Runbook Library</h2>
          <div className="runbook-filters">
            <input
              className="lab-input"
              type="search"
              placeholder="Filter runbooks..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="runbook-filter-row">
              <label className="runbook-filter-control">
                <span>Status</span>
                <select
                  className="runbook-select"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">All</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="runbook-filter-control">
                <span>Category</span>
                <select
                  className="runbook-select"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="all">All</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="runbook-filter-control">
                <span>Tag</span>
                <select
                  className="runbook-select"
                  value={tagFilter}
                  onChange={(event) => setTagFilter(event.target.value)}
                >
                  <option value="all">All</option>
                  {tags.map((tag) => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </label>
            </div>
            <p className="inline-status">
              {filteredRunbooks.length} runbook{filteredRunbooks.length === 1 ? "" : "s"} matched
            </p>
          </div>
          <div className="module-link-list">
            {filteredRunbooks.map((runbook) => (
              <Link
                key={runbook.id}
                className={`route-link ${activeRunbook?.id === runbook.id ? "is-active" : ""}`}
                to={`/runbooks/${runbook.id}`}
              >
                {runbook.title} ({runbook.status})
              </Link>
            ))}
            {filteredRunbooks.length === 0 ? (
              <p className="inline-status">No runbooks match current filters.</p>
            ) : null}
          </div>
        </article>

        {activeRunbook ? (
          <article className="console-card">
            <h2>{activeRunbook.title}</h2>
            <p>{activeRunbook.summary}</p>
            <p className="inline-status">
              {activeRunbook.category} | {activeRunbook.status} | updated {activeRunbook.updatedAt}
            </p>
            <div className="tag-list">
              {activeRunbook.tags.map((tag) => (
                <span key={tag} className="search-facet">{tag}</span>
              ))}
            </div>
            <p>
              <Link className="route-link" to={`/runbooks/${activeRunbook.id}/run`}>
                Open Run Mode
              </Link>
            </p>
            <ol className="doc-list">
              {activeRunbook.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
        ) : (
          <article className="console-card">
            <h2>No runbook found</h2>
            <p>Select a runbook from the library list.</p>
          </article>
        )}
      </div>
    </>
  );
}

export default RunbooksPage;
