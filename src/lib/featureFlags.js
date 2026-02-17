function isApiLearningContentEnabled() {
  return String(import.meta.env.VITE_USE_API_CONTENT ?? "false").toLowerCase() === "true";
}

function isLocalContentFallbackAllowed() {
  const override = import.meta.env.VITE_API_CONTENT_ALLOW_FALLBACK;
  if (override !== undefined) {
    return String(override).toLowerCase() === "true";
  }

  if (!isApiLearningContentEnabled()) {
    return true;
  }

  return !import.meta.env.PROD;
}

function getSignInUrl() {
  return import.meta.env.VITE_SIGN_IN_URL ?? "/auth/sign-in";
}

export { getSignInUrl, isApiLearningContentEnabled, isLocalContentFallbackAllowed };
