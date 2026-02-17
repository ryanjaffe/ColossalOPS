import React from "react";

function PlaceholderPage({ title, detail }) {
  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>{title}</h1>
      <p>{detail}</p>
      <div className="workspace-cards">
        <article className="console-card">
          <h2>Scope Note</h2>
          <p>This area is intentionally deferred by Sprint 1 scope freeze.</p>
        </article>
      </div>
    </>
  );
}

export default PlaceholderPage;
