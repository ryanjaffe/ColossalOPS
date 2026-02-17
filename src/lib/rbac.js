const USER_ROLE_STORAGE_KEY = "colossalops.userRole.v1";
const ROLE_UPDATED_EVENT = "colossalops:role-updated";
const ALL_ROLES = ["learner", "author", "admin"];

function normalizeRole(value) {
  return String(value ?? "").toLowerCase().trim();
}

function isKnownRole(value) {
  return ALL_ROLES.includes(normalizeRole(value));
}

function getCurrentRole() {
  try {
    const persisted = window.localStorage.getItem(USER_ROLE_STORAGE_KEY);
    if (isKnownRole(persisted)) {
      return normalizeRole(persisted);
    }
  } catch {
    // Ignore read errors and use default role.
  }

  return "learner";
}

function setCurrentRole(nextRole) {
  const normalized = normalizeRole(nextRole);
  if (!isKnownRole(normalized)) {
    throw new Error(`Unknown role: ${nextRole}`);
  }

  window.localStorage.setItem(USER_ROLE_STORAGE_KEY, normalized);
  window.dispatchEvent(new CustomEvent(ROLE_UPDATED_EVENT, { detail: { role: normalized } }));
  return normalized;
}

function canAccessAdmin(role) {
  return normalizeRole(role) === "admin";
}

export {
  ALL_ROLES,
  ROLE_UPDATED_EVENT,
  USER_ROLE_STORAGE_KEY,
  canAccessAdmin,
  getCurrentRole,
  setCurrentRole
};
