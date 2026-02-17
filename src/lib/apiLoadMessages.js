function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getStatusSpecificLoadMessage({ error, resource, id }) {
  const status = error?.status;
  const label = `${resource} '${id}'`;

  if (status === 401) {
    return `Sign-in required to load ${label}.`;
  }

  if (status === 403) {
    return `Access denied for ${label}.`;
  }

  if (status === 404) {
    return `${capitalize(resource)} '${id}' was not found.`;
  }

  return `Unable to load ${label}.`;
}

function withFallbackMessage(baseMessage, fallbackId) {
  if (!fallbackId) {
    return baseMessage;
  }

  return `${baseMessage} Showing local fallback '${fallbackId}'.`;
}

export { getStatusSpecificLoadMessage, withFallbackMessage };
