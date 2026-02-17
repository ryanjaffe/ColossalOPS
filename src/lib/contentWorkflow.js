import { getAllDocs } from "../content/docsContent";
import { getAllRunbooks } from "../content/runbooksContent";

const CONTENT_WORKFLOW_STORAGE_KEY = "colossalops.contentWorkflow.v1";
const CONTENT_WORKFLOW_UPDATED_EVENT = "colossalops:content-workflow-updated";

const ALLOWED_TRANSITIONS = {
  draft: ["pending_review"],
  pending_review: ["draft", "published"],
  published: ["archived"],
  archived: ["draft"]
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getSeedItems() {
  const docs = getAllDocs().map((doc) => ({
    contentType: "doc",
    contentId: doc.id,
    title: doc.title,
    category: doc.category,
    status: doc.status ?? "draft",
    updatedAt: doc.updatedAt ?? new Date().toISOString().slice(0, 10)
  }));

  const runbooks = getAllRunbooks().map((runbook) => ({
    contentType: "runbook",
    contentId: runbook.id,
    title: runbook.title,
    category: runbook.category,
    status: runbook.status ?? "draft",
    updatedAt: runbook.updatedAt ?? new Date().toISOString().slice(0, 10)
  }));

  return [...docs, ...runbooks];
}

function makeItemKey(contentType, contentId) {
  return `${contentType}:${contentId}`;
}

function readWorkflowState() {
  try {
    const raw = window.localStorage.getItem(CONTENT_WORKFLOW_STORAGE_KEY);
    if (!raw) {
      return { items: {}, history: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      items: parsed?.items && typeof parsed.items === "object" ? parsed.items : {},
      history: Array.isArray(parsed?.history) ? parsed.history : []
    };
  } catch {
    return { items: {}, history: [] };
  }
}

function writeWorkflowState(nextState) {
  window.localStorage.setItem(CONTENT_WORKFLOW_STORAGE_KEY, JSON.stringify(nextState));
  window.dispatchEvent(new CustomEvent(CONTENT_WORKFLOW_UPDATED_EVENT));
}

function getContentCatalog() {
  const state = readWorkflowState();
  const seedItems = getSeedItems();

  return seedItems.map((item) => {
    const key = makeItemKey(item.contentType, item.contentId);
    const override = state.items[key];
    return {
      ...item,
      status: override?.status ?? item.status,
      updatedAt: override?.updatedAt ?? item.updatedAt,
      updatedBy: override?.updatedBy ?? ""
    };
  });
}

function getWorkflowHistory() {
  return readWorkflowState().history;
}

function getDocsWithWorkflow() {
  const docs = getAllDocs();
  const byKey = new Map(
    getContentCatalog()
      .filter((item) => item.contentType === "doc")
      .map((item) => [item.contentId, item])
  );

  return docs.map((doc) => {
    const override = byKey.get(doc.id);
    return {
      ...doc,
      status: override?.status ?? doc.status,
      updatedAt: override?.updatedAt ?? doc.updatedAt,
      updatedBy: override?.updatedBy ?? ""
    };
  });
}

function getRunbooksWithWorkflow() {
  const runbooks = getAllRunbooks();
  const byKey = new Map(
    getContentCatalog()
      .filter((item) => item.contentType === "runbook")
      .map((item) => [item.contentId, item])
  );

  return runbooks.map((runbook) => {
    const override = byKey.get(runbook.id);
    return {
      ...runbook,
      status: override?.status ?? runbook.status,
      updatedAt: override?.updatedAt ?? runbook.updatedAt,
      updatedBy: override?.updatedBy ?? ""
    };
  });
}

function requestStatusTransition({ contentType, contentId, toStatus, actor = "admin", note = "" }) {
  const catalog = getContentCatalog();
  const item = catalog.find(
    (entry) => entry.contentType === contentType && entry.contentId === contentId
  );

  if (!item) {
    throw new Error(`Content item not found: ${contentType}/${contentId}`);
  }

  const allowed = ALLOWED_TRANSITIONS[item.status] ?? [];
  if (!allowed.includes(toStatus)) {
    throw new Error(`Invalid transition: ${item.status} -> ${toStatus}`);
  }

  const nextState = readWorkflowState();
  const key = makeItemKey(contentType, contentId);
  const timestamp = new Date().toISOString();
  nextState.items[key] = {
    status: toStatus,
    updatedAt: timestamp.slice(0, 10),
    updatedBy: actor
  };
  nextState.history = [
    {
      id: `${timestamp}-${key}`,
      timestamp,
      contentType,
      contentId,
      title: item.title,
      fromStatus: item.status,
      toStatus,
      actor,
      note
    },
    ...nextState.history
  ].slice(0, 200);

  writeWorkflowState(nextState);
  return nextState.items[key];
}

export {
  CONTENT_WORKFLOW_UPDATED_EVENT,
  getContentCatalog,
  getDocsWithWorkflow,
  getRunbooksWithWorkflow,
  getWorkflowHistory,
  requestStatusTransition
};
