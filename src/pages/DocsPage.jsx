import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDefaultDocId, getDocById } from "../content/docsContent";
import {
  CONTENT_WORKFLOW_UPDATED_EVENT,
  getDocsWithWorkflow
} from "../lib/contentWorkflow";
import { trackEvent } from "../lib/telemetry";

function normalizeValue(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function DocsPage() {
  const { docId } = useParams();
  const [workflowVersion, setWorkflowVersion] = useState(0);
  const docs = useMemo(() => getDocsWithWorkflow(), [workflowVersion]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const resolvedDocId = docId ?? getDefaultDocId();

  const categories = useMemo(
    () => Array.from(new Set(docs.map((doc) => doc.category))).sort(),
    [docs]
  );
  const tags = useMemo(
    () => Array.from(new Set(docs.flatMap((doc) => doc.tags))).sort(),
    [docs]
  );

  const filteredDocs = useMemo(() => {
    const normalizedQuery = normalizeValue(query);
    return docs.filter((doc) => {
      if (categoryFilter !== "all" && doc.category !== categoryFilter) {
        return false;
      }
      if (tagFilter !== "all" && !doc.tags.includes(tagFilter)) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = normalizeValue(
        `${doc.title} ${doc.summary} ${doc.category} ${doc.tags.join(" ")} ${doc.body.join(" ")}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [categoryFilter, docs, query, tagFilter]);

  const activeDoc = useMemo(() => {
    const requested = getDocById(resolvedDocId);
    if (requested && filteredDocs.some((doc) => doc.id === requested.id)) {
      return requested;
    }
    return filteredDocs[0] ?? null;
  }, [filteredDocs, resolvedDocId]);

  useEffect(() => {
    const onWorkflowUpdated = () => setWorkflowVersion((value) => value + 1);
    window.addEventListener(CONTENT_WORKFLOW_UPDATED_EVENT, onWorkflowUpdated);
    return () => window.removeEventListener(CONTENT_WORKFLOW_UPDATED_EVENT, onWorkflowUpdated);
  }, []);

  useEffect(() => {
    if (!activeDoc) {
      return;
    }
    trackEvent("doc_viewed", {
      docId: activeDoc.id,
      category: activeDoc.category,
      status: activeDoc.status
    });
  }, [activeDoc]);

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Docs</h1>
      <p>Internal reference docs and quick triage guides.</p>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Library</h2>
          <div className="doc-filters">
            <input
              className="lab-input"
              type="search"
              placeholder="Filter docs..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="doc-filter-row">
              <label className="doc-filter-control">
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
              <label className="doc-filter-control">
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
              {filteredDocs.length} doc{filteredDocs.length === 1 ? "" : "s"} matched
            </p>
            <div className="doc-chip-row" aria-label="Category quick filters">
              <button
                type="button"
                className={`search-facet ${categoryFilter === "all" ? "is-active" : ""}`}
                onClick={() => setCategoryFilter("all")}
              >
                All categories
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`search-facet ${categoryFilter === category ? "is-active" : ""}`}
                  onClick={() => setCategoryFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="doc-chip-row" aria-label="Tag quick filters">
              <button
                type="button"
                className={`search-facet ${tagFilter === "all" ? "is-active" : ""}`}
                onClick={() => setTagFilter("all")}
              >
                All tags
              </button>
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`search-facet ${tagFilter === tag ? "is-active" : ""}`}
                  onClick={() => setTagFilter(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className="module-link-list">
            {filteredDocs.map((doc) => (
              <Link
                key={doc.id}
                className={`route-link ${activeDoc?.id === doc.id ? "is-active" : ""}`}
                to={`/docs/${doc.id}`}
              >
                {doc.title} ({doc.status})
              </Link>
            ))}
            {filteredDocs.length === 0 ? (
              <p className="inline-status">No docs match current filters.</p>
            ) : null}
          </div>
        </article>

        {activeDoc ? (
          <article className="console-card">
            <h2>{activeDoc.title}</h2>
            <p>{activeDoc.summary}</p>
            <p className="inline-status">
              {activeDoc.category} | {activeDoc.status} | updated {activeDoc.updatedAt}
            </p>
            <div className="tag-list">
              {activeDoc.tags.map((tag) => (
                <span key={tag} className="search-facet">{tag}</span>
              ))}
            </div>
            <ul className="doc-list">
              {activeDoc.body.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ) : (
          <article className="console-card">
            <h2>No doc found</h2>
            <p>Select a doc from the library list.</p>
          </article>
        )}
      </div>
    </>
  );
}

export default DocsPage;
