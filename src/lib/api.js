const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    },
    ...options
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!response.ok) {
    const message = data?.error?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export function completeModuleProgress(moduleId) {
  return requestJson(`/modules/${encodeURIComponent(moduleId)}/progress/complete`, {
    method: "POST"
  });
}

export function getModule(moduleId) {
  return requestJson(`/modules/${encodeURIComponent(moduleId)}`, {
    method: "GET"
  });
}

export function getModules() {
  return requestJson("/modules", {
    method: "GET"
  });
}

export function getLabScenario(labId) {
  return requestJson(`/labs/${encodeURIComponent(labId)}`, {
    method: "GET"
  });
}

export function getLatestLabAttempt(labId) {
  return requestJson(`/labs/${encodeURIComponent(labId)}/attempts/latest`, {
    method: "GET"
  });
}

export function getLabAttempt(attemptId) {
  return requestJson(`/lab-attempts/${encodeURIComponent(attemptId)}`, {
    method: "GET"
  });
}

export function createLabAttempt(labId) {
  return requestJson(`/labs/${encodeURIComponent(labId)}/attempts`, {
    method: "POST",
    body: JSON.stringify({ mode: "standard" })
  });
}

export function updateLabAttempt(attemptId, payload) {
  return requestJson(`/lab-attempts/${encodeURIComponent(attemptId)}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function addLabEvidence(attemptId, payload) {
  return requestJson(`/lab-attempts/${encodeURIComponent(attemptId)}/evidence`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function upsertLabNote(attemptId, contentText) {
  return requestJson(`/lab-attempts/${encodeURIComponent(attemptId)}/note`, {
    method: "PUT",
    body: JSON.stringify({ content_text: contentText })
  });
}

export function exportLabAttempt(attemptId) {
  return requestJson(`/lab-attempts/${encodeURIComponent(attemptId)}/export?format=ticket-note`, {
    method: "GET"
  });
}

export function checkApiHealth() {
  return requestJson("/health", {
    method: "GET"
  });
}
