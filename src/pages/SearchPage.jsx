import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchContent } from "../content/searchIndex";
import { trackEvent } from "../lib/telemetry";

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("q") ?? "";
  const [queryInput, setQueryInput] = useState(queryFromUrl);

  useEffect(() => {
    setQueryInput(queryFromUrl);
  }, [queryFromUrl]);

  const results = useMemo(() => searchContent(queryFromUrl), [queryFromUrl]);

  useEffect(() => {
    if (!queryFromUrl.trim()) {
      return;
    }

    trackEvent("search_executed", {
      query: queryFromUrl,
      resultCount: results.length
    });
  }, [queryFromUrl, results.length]);

  const counts = useMemo(
    () =>
      results.reduce(
        (acc, result) => {
          acc[result.type] = (acc[result.type] ?? 0) + 1;
          return acc;
        },
        { module: 0, "module-section": 0, lab: 0, doc: 0, runbook: 0 }
      ),
    [results]
  );

  const submitQuery = (event) => {
    event.preventDefault();
    const next = queryInput.trim();
    if (!next) {
      setSearchParams({});
      return;
    }
    setSearchParams({ q: next });
  };

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Search</h1>
      <p>Search learning modules, lesson sections, and lab scenarios.</p>

      <form className="search-form console-card" onSubmit={submitQuery}>
        <label className="panel-subtitle" htmlFor="search-query-input">Query</label>
        <div className="search-input-row">
          <input
            id="search-query-input"
            className="lab-input"
            type="search"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Try: dns timeout, vpn auth, subnet"
          />
          <button type="submit" className="lab-action">Search</button>
        </div>
      </form>

      {queryFromUrl ? (
        <section className="search-summary">
          <p>
            {results.length} result{results.length === 1 ? "" : "s"} for <strong>{queryFromUrl}</strong>
          </p>
          <div className="search-facets">
            <span className="search-facet">Modules: {counts.module}</span>
            <span className="search-facet">Sections: {counts["module-section"]}</span>
            <span className="search-facet">Labs: {counts.lab}</span>
            <span className="search-facet">Docs: {counts.doc}</span>
            <span className="search-facet">Runbooks: {counts.runbook}</span>
          </div>
        </section>
      ) : (
        <section className="search-summary">
          <p>Enter a query to search across the learning hub content.</p>
        </section>
      )}

      <section className="search-results">
        {queryFromUrl && results.length === 0 ? (
          <article className="console-card">
            <h2>No results</h2>
            <p>Try broader terms such as "dns", "vpn", "auth", or "ticket".</p>
          </article>
        ) : null}

        {results.map((result) => (
          <article key={result.id} className="console-card search-result-card">
            <div className="search-result-head">
              <h2>{result.title}</h2>
              <span className="search-result-type">{result.type}</span>
            </div>
            <p>{result.subtitle}</p>
            <p className="search-snippet">{result.snippet}</p>
            <Link className="route-link" to={result.route}>
              Open result
            </Link>
          </article>
        ))}
      </section>
    </>
  );
}

export default SearchPage;
