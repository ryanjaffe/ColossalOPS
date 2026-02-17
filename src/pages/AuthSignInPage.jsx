import React from "react";
import { Link, useLocation } from "react-router-dom";

function AuthSignInPage({ returnPath }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const requestedReturnTo = params.get("returnTo");
  const resolvedReturnPath =
    requestedReturnTo && requestedReturnTo.startsWith("/") ? requestedReturnTo : returnPath;

  return (
    <>
      <div className="panel-label">AUTH</div>
      <h1>Sign In Required</h1>
      <p>
        Authentication integration is pending. This placeholder confirms the sign-in
        route for protected module/lab loads.
      </p>
      {requestedReturnTo ? (
        <p className="inline-status">Return target captured: {resolvedReturnPath}</p>
      ) : null}
      <div className="workspace-cards">
        <article className="console-card">
          <h2>Next Step</h2>
          <p>
            Connect this route to your identity provider flow and redirect back to the
            requested learning page after successful sign-in.
          </p>
        </article>
        <article className="console-card">
          <h2>Return</h2>
          <p>
            <Link className="route-link" to={resolvedReturnPath}>
              Return to requested page
            </Link>
          </p>
        </article>
      </div>
    </>
  );
}

export default AuthSignInPage;
