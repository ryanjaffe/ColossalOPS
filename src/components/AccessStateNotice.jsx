import React from "react";
import { trackEvent } from "../lib/telemetry";

function buildSignInHref(signInUrl) {
  const fallbackReturnTo = "/learning/module/networking-primitives";
  const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}` || fallbackReturnTo;

  const baseUrl = new URL(signInUrl, window.location.origin);
  if (!baseUrl.searchParams.has("returnTo")) {
    baseUrl.searchParams.set("returnTo", returnTo);
  }

  if (baseUrl.origin === window.location.origin) {
    return `${baseUrl.pathname}${baseUrl.search}${baseUrl.hash}`;
  }

  return baseUrl.toString();
}

function AccessStateNotice({ statusCode, contextLabel, signInUrl }) {
  if (statusCode !== 401 && statusCode !== 403) {
    return null;
  }

  if (statusCode === 403) {
    return (
      <div className="access-state-notice is-forbidden" role="status" aria-live="polite">
        <p>Access denied for {contextLabel}. Contact your administrator for access.</p>
      </div>
    );
  }

  return (
    <div className="access-state-notice is-auth" role="status" aria-live="polite">
      <p>Sign-in required to continue {contextLabel}.</p>
      <button
        type="button"
        className="lab-action"
        onClick={() => {
          const href = buildSignInHref(signInUrl);
          trackEvent("auth_sign_in_redirect_started", {
            context: contextLabel,
            returnTo: `${window.location.pathname}${window.location.search}${window.location.hash}`
          });
          window.location.assign(href);
        }}
      >
        Sign In
      </button>
    </div>
  );
}

export default AccessStateNotice;
