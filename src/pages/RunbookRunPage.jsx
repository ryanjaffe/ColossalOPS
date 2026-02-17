import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDefaultRunbookId, getRunbookById } from "../content/runbooksContent";
import { trackEvent } from "../lib/telemetry";

const RUN_STORAGE_KEY = "colossalops.runbookRuns.v1";
const MAX_EVIDENCE_TEXT = 240;

function readRunbookRuns() {
  try {
    const raw = window.localStorage.getItem(RUN_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeRunbookRuns(state) {
  try {
    window.localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore persistence errors for run-mode state.
  }
}

function formatTime(value) {
  if (!value) {
    return "";
  }
  return new Date(value).toLocaleTimeString();
}

function createInitialState(runbook) {
  return {
    status: "not_started",
    startedAt: "",
    completedAt: "",
    currentStepIndex: 0,
    stepDone: Array.from({ length: runbook.steps.length }, () => false),
    evidence: [],
    notes: ""
  };
}

function normalizeState(runbook, value) {
  const initial = createInitialState(runbook);
  const stepDone = Array.from({ length: runbook.steps.length }, (_, index) =>
    Boolean(value?.stepDone?.[index])
  );

  return {
    status: value?.status ?? initial.status,
    startedAt: value?.startedAt ?? initial.startedAt,
    completedAt: value?.completedAt ?? initial.completedAt,
    currentStepIndex:
      Number.isInteger(value?.currentStepIndex) && value.currentStepIndex >= 0
        ? Math.min(value.currentStepIndex, Math.max(0, runbook.steps.length - 1))
        : 0,
    stepDone,
    evidence: Array.isArray(value?.evidence) ? value.evidence : [],
    notes: String(value?.notes ?? "")
  };
}

function RunbookRunPage() {
  const { runbookId } = useParams();
  const resolvedRunbookId = runbookId ?? getDefaultRunbookId();
  const runbook = getRunbookById(resolvedRunbookId) ?? getRunbookById(getDefaultRunbookId());
  const [runState, setRunState] = useState(() => normalizeState(runbook, null));
  const [evidenceInput, setEvidenceInput] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    const allRuns = readRunbookRuns();
    const persisted = allRuns[runbook.id] ?? null;
    setRunState(normalizeState(runbook, persisted));
  }, [runbook]);

  const saveRunState = (nextState) => {
    const allRuns = readRunbookRuns();
    allRuns[runbook.id] = nextState;
    writeRunbookRuns(allRuns);
    setRunState(nextState);
  };

  const completedCount = useMemo(
    () => runState.stepDone.filter(Boolean).length,
    [runState.stepDone]
  );

  const beginRun = () => {
    if (runState.status !== "not_started") {
      return;
    }

    const next = {
      ...runState,
      status: "in_progress",
      startedAt: new Date().toISOString()
    };
    saveRunState(next);
    trackEvent("runbook_run_started", { runbookId: runbook.id });
  };

  const toggleStep = (index) => {
    const nextStepDone = runState.stepDone.map((isDone, currentIndex) =>
      currentIndex === index ? !isDone : isDone
    );
    const allDone = nextStepDone.length > 0 && nextStepDone.every(Boolean);
    const nextIncomplete = nextStepDone.findIndex((isDone) => !isDone);

    const nextStatus = allDone ? "completed" : "in_progress";
    const nextState = {
      ...runState,
      status: nextStatus,
      startedAt: runState.startedAt || new Date().toISOString(),
      completedAt: allDone ? new Date().toISOString() : "",
      currentStepIndex: nextIncomplete >= 0 ? nextIncomplete : Math.max(0, runbook.steps.length - 1),
      stepDone: nextStepDone
    };

    saveRunState(nextState);
    trackEvent("runbook_step_toggled", {
      runbookId: runbook.id,
      stepIndex: index,
      checked: nextStepDone[index],
      completedCount: nextStepDone.filter(Boolean).length
    });
  };

  const setActiveStep = (index) => {
    const nextState = {
      ...runState,
      currentStepIndex: index,
      status: runState.status === "not_started" ? "in_progress" : runState.status,
      startedAt: runState.startedAt || new Date().toISOString()
    };
    saveRunState(nextState);
  };

  const addEvidence = (source) => {
    const text = evidenceInput.replace(/\s+/g, " ").trim().slice(0, MAX_EVIDENCE_TEXT);
    if (!text) {
      setValidationError("Evidence line cannot be empty.");
      return;
    }

    const entry = {
      id: `${Date.now()}-${runState.evidence.length}`,
      source,
      text,
      capturedAt: new Date().toISOString()
    };

    const nextState = {
      ...runState,
      status: runState.status === "not_started" ? "in_progress" : runState.status,
      startedAt: runState.startedAt || new Date().toISOString(),
      evidence: [...runState.evidence, entry]
    };
    saveRunState(nextState);
    setEvidenceInput("");
    setValidationError("");
    trackEvent("runbook_evidence_linked", { runbookId: runbook.id, source });
  };

  const linkRelatedLab = () => {
    if (!runbook.relatedLabId) {
      return;
    }
    const entry = {
      id: `${Date.now()}-${runState.evidence.length}`,
      source: "lab_link",
      text: `Linked lab evidence from /learning/lab/${runbook.relatedLabId}`,
      capturedAt: new Date().toISOString()
    };
    const nextState = {
      ...runState,
      status: runState.status === "not_started" ? "in_progress" : runState.status,
      startedAt: runState.startedAt || new Date().toISOString(),
      evidence: [...runState.evidence, entry]
    };
    saveRunState(nextState);
    trackEvent("runbook_evidence_linked", {
      runbookId: runbook.id,
      source: "lab_link",
      labId: runbook.relatedLabId
    });
  };

  const resetRun = () => {
    saveRunState(createInitialState(runbook));
    setEvidenceInput("");
    setValidationError("");
    trackEvent("runbook_run_reset", { runbookId: runbook.id });
  };

  const completionPercent =
    runbook.steps.length === 0 ? 0 : Math.round((completedCount / runbook.steps.length) * 100);

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Run Mode: {runbook.title}</h1>
      <p>Execute steps, capture evidence links, and maintain run state.</p>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Run State</h2>
          <p className="inline-status">
            Status: {runState.status} | Progress: {completedCount}/{runbook.steps.length} ({completionPercent}%)
          </p>
          {runState.startedAt ? (
            <p className="inline-status">Started: {formatTime(runState.startedAt)}</p>
          ) : null}
          {runState.completedAt ? (
            <p className="inline-status">Completed: {formatTime(runState.completedAt)}</p>
          ) : null}
          <div className="run-actions">
            <button
              type="button"
              className="lab-action"
              onClick={beginRun}
              disabled={runState.status !== "not_started"}
            >
              Start Run
            </button>
            <button type="button" className="lab-action" onClick={resetRun}>
              Reset Run
            </button>
            <Link className="route-link" to={`/runbooks/${runbook.id}`}>
              Back to Viewer
            </Link>
          </div>
        </article>

        <article className="console-card">
          <h2>Step Progression</h2>
          <ol className="run-step-list">
            {runbook.steps.map((step, index) => (
              <li
                key={step}
                className={`run-step-item ${runState.currentStepIndex === index ? "is-active" : ""}`}
              >
                <label className="run-step-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(runState.stepDone[index])}
                    onChange={() => toggleStep(index)}
                  />
                  <span>{step}</span>
                </label>
                <button
                  type="button"
                  className="lab-action"
                  onClick={() => setActiveStep(index)}
                >
                  Focus
                </button>
              </li>
            ))}
          </ol>
        </article>

        <article className="console-card">
          <h2>Evidence Linkage</h2>
          <div className="evidence-input-row">
            <input
              className="lab-input"
              type="text"
              value={evidenceInput}
              onChange={(event) => setEvidenceInput(event.target.value)}
              placeholder="Add evidence note or reference..."
              maxLength={MAX_EVIDENCE_TEXT}
            />
            <button type="button" className="lab-action" onClick={() => addEvidence("manual")}>
              Add
            </button>
          </div>
          {validationError ? <p className="copy-error">{validationError}</p> : null}
          <div className="run-actions">
            <button type="button" className="lab-action" onClick={() => addEvidence("external_ref")}>
              Link Ref
            </button>
            {runbook.relatedLabId ? (
              <>
                <button type="button" className="lab-action" onClick={linkRelatedLab}>
                  Link Related Lab
                </button>
                <Link className="route-link" to={`/learning/lab/${runbook.relatedLabId}`}>
                  Open Related Lab
                </Link>
              </>
            ) : null}
          </div>
          <ul className="evidence-list">
            {runState.evidence.map((item) => (
              <li key={item.id}>
                [{formatTime(item.capturedAt)}] ({item.source}) {item.text}
              </li>
            ))}
            {runState.evidence.length === 0 ? (
              <li>No evidence links captured yet.</li>
            ) : null}
          </ul>
        </article>
      </div>
    </>
  );
}

export default RunbookRunPage;
