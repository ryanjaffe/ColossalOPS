import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AccessStateNotice from "../components/AccessStateNotice";
import RequestBanner from "../components/RequestBanner";
import { getDefaultModuleId } from "../content/learningContent";
import {
  addLabEvidence,
  createLabAttempt,
  exportLabAttempt,
  getLatestLabAttempt,
  getLabScenario,
  updateLabAttempt,
  upsertLabNote
} from "../lib/api";
import { getStatusSpecificLoadMessage, withFallbackMessage } from "../lib/apiLoadMessages";
import { assertLabScenarioShape, assertLatestAttemptShape } from "../lib/apiValidation";
import {
  getSignInUrl,
  isApiLearningContentEnabled,
  isLocalContentFallbackAllowed
} from "../lib/featureFlags";
import { fromRequestFlags } from "../lib/requestState";
import { trackEvent } from "../lib/telemetry";

const DEFAULT_MODULE_ID = getDefaultModuleId();
const MAX_DIAGNOSIS_CHARS = 500;
const MAX_FIX_CHARS = 500;
const MAX_EVIDENCE_CHARS = 240;
const MAX_EVIDENCE_ITEMS = 20;

const LOCAL_LAB_SCENARIOS = {
  "payroll-site-unreachable": {
    moduleId: "networking-primitives",
    tier: "Networking",
    title: "User can't reach payroll site",
    severity: "High",
    requester: "Finance - Jenna T.",
    ticket: "INC-4821",
    userQuote: "Payroll portal times out from my desk, but works on phone hotspot.",
    constraints: [
      "Do not reboot finance workstation during payroll window.",
      "No firewall changes without evidence.",
      "Capture test results for escalation notes."
    ],
    knownGood: "Another finance user on VLAN-20 can open the site.",
    verification: "Confirm payroll site resolves internally and loads from finance workstation.",
    decision: {
      prompt: "What is your first move?",
      options: [
        {
          id: "dns-first",
          label: "Check DNS resolution first",
          rationale: "Name-based failure from office network points to DNS path risk.",
          outcome: "nslookup returns NXDOMAIN internally; public resolver returns valid record.",
          recommendedTool: "nslookup"
        },
        {
          id: "port-first",
          label: "Test 443 connectivity first",
          rationale: "Confirms transport path but may miss name resolution issues.",
          outcome: "Port 443 reachable by IP, hostname still fails.",
          recommendedTool: "ipconfig"
        },
        {
          id: "firewall-first",
          label: "Assume firewall block",
          rationale: "Possible, but low confidence before L3/L7 checks.",
          outcome: "No blocking rule found; time lost with no isolating signal.",
          recommendedTool: "logs"
        }
      ]
    },
    toolOutputs: {
      ipconfig: [
        "IPv4 Address. . . . . . . . . . . : 10.20.14.56",
        "Subnet Mask . . . . . . . . . . . : 255.255.255.0",
        "Default Gateway . . . . . . . . . : 10.20.14.1",
        "DNS Servers . . . . . . . . . . . : 10.20.2.10",
        "DNS Servers . . . . . . . . . . . : 10.20.2.11"
      ],
      nslookup: [
        "Server: dc01.internal.local",
        "Address: 10.20.2.10",
        "",
        "*** payroll.company.local can't find payroll.company.local: Non-existent domain",
        "",
        "(control test against public DNS)",
        "Name: payroll.company.local",
        "Address: 198.51.100.42"
      ],
      logs: [
        "09:14:22 DNS forwarder timeout for payroll.company.local",
        "09:14:23 Retry sent to upstream 10.1.0.53",
        "09:14:24 Upstream response: NXDOMAIN",
        "09:14:29 No deny event for 198.51.100.42:443 in edge firewall"
      ]
    }
  },
  "vpn-auth-loop-remote": {
    moduleId: "services-core",
    tier: "Troubleshooting",
    title: "Remote user stuck in VPN auth loop",
    severity: "High",
    requester: "Operations - Marco R.",
    ticket: "INC-5094",
    userQuote: "VPN signs in, then disconnects and prompts me again every minute.",
    constraints: [
      "User is mid-shift; keep interruptions under 10 minutes.",
      "Do not disable MFA tenant-wide for testing.",
      "Capture exact auth error codes before escalation."
    ],
    knownGood: "Two users on same VPN profile are stable from the same ISP region.",
    verification: "Confirm user stays connected for 10+ minutes and can reach internal portal by name.",
    decision: {
      prompt: "What do you check first?",
      options: [
        {
          id: "time-token-first",
          label: "Validate clock drift and token validity",
          rationale: "Repeated sign-in loops often point to token/cert validation issues.",
          outcome: "Endpoint clock is 6 minutes behind; token validation fails intermittently.",
          recommendedTool: "authlog"
        },
        {
          id: "dns-path-first",
          label: "Check VPN DNS split path",
          rationale: "Wrong resolver path can cause portal and IdP callback failures.",
          outcome: "Internal resolver unreachable over tunnel until profile DNS list is corrected.",
          recommendedTool: "nslookup"
        },
        {
          id: "network-jitter-first",
          label: "Test transport stability over tunnel",
          rationale: "Flapping sessions can be transport/NAT timeout under poor links.",
          outcome: "Packet loss is low; disconnects align with auth refresh, not transport drops.",
          recommendedTool: "ipconfig"
        }
      ]
    },
    toolOutputs: {
      ipconfig: [
        "PPP adapter CorpVPN:",
        "IPv4 Address. . . . . . . . . . . : 172.19.44.23",
        "Subnet Mask . . . . . . . . . . . : 255.255.255.255",
        "DNS Servers . . . . . . . . . . . : 172.19.0.10",
        "DNS Servers . . . . . . . . . . . : 172.19.0.11"
      ],
      nslookup: [
        "Server:  UnKnown",
        "Address: 172.19.0.10",
        "",
        "Name:    intranet.company.local",
        "Address: 10.44.8.15",
        "",
        "(before profile fix, query timeout was returned)"
      ],
      authlog: [
        "10:02:11 VPN SSO token refresh started",
        "10:02:12 Error AADSTS50076 - additional auth required",
        "10:02:13 Local time skew detected: -00:06:08",
        "10:02:15 Session terminated: token validation failed"
      ]
    }
  }
};

function buildUnavailableScenario(labId) {
  return {
    moduleId: DEFAULT_MODULE_ID,
    tier: "Troubleshooting",
    title: `Lab unavailable: ${labId}`,
    severity: "Unknown",
    requester: "Unavailable",
    ticket: "N/A",
    userQuote: "Lab scenario could not be loaded from API.",
    constraints: ["Sign in or request access to load this lab scenario."],
    knownGood: "No scenario data available.",
    verification: "Retry after authentication and access are confirmed.",
    decision: {
      prompt: "Lab content unavailable.",
      options: []
    },
    toolOutputs: {
      logs: ["Lab scenario unavailable."]
    }
  };
}

function normalizeApiLabScenario(apiLab, fallbackLabId) {
  const caseFile = apiLab?.case_file ?? {};
  const toolOutputsRaw = apiLab?.tool_outputs ?? {};
  const toolOutputs = Object.fromEntries(
    Object.entries(toolOutputsRaw)
      .filter(([, value]) => Array.isArray(value))
      .map(([tool, lines]) => [tool, lines.map((line) => String(line))])
  );
  const toolKeys = Object.keys(toolOutputs);
  const fallbackTool = toolKeys[0] ?? "logs";
  if (toolKeys.length === 0) {
    toolOutputs.logs = ["No tool output available."];
  }

  const decisionOptions = Array.isArray(apiLab?.branching?.options)
    ? apiLab.branching.options.map((option, index) => ({
        id: option.id ?? `option-${index + 1}`,
        label: option.label ?? `Option ${index + 1}`,
        rationale: option.rationale ?? "No rationale provided.",
        outcome: option.outcome ?? "No outcome provided.",
        recommendedTool:
          option.recommended_tool && toolOutputs[option.recommended_tool]
            ? option.recommended_tool
            : fallbackTool
      }))
    : [];

  return {
    moduleId: apiLab?.module_id ?? caseFile.module_id ?? DEFAULT_MODULE_ID,
    tier: caseFile.tier ?? apiLab?.tier ?? "Troubleshooting",
    title: apiLab?.title ?? caseFile.title ?? "Lab Scenario",
    severity: caseFile.severity ?? "Medium",
    requester: caseFile.requester ?? "Unknown",
    ticket: caseFile.ticket ?? `LAB-${(apiLab?.slug ?? fallbackLabId).toUpperCase()}`,
    userQuote: caseFile.user_quote ?? "No user report provided.",
    constraints: Array.isArray(caseFile.constraints)
      ? caseFile.constraints
      : ["Capture evidence before escalation."],
    knownGood: caseFile.known_good ?? "No known-good reference provided.",
    verification:
      caseFile.verification ?? "Confirm service is stable and user impact is cleared.",
    decision: {
      prompt: apiLab?.branching?.prompt ?? "What is your first move?",
      options:
        decisionOptions.length > 0
          ? decisionOptions
          : [
              {
                id: "baseline-check",
                label: "Capture baseline evidence first",
                rationale: "Start with objective evidence before making changes.",
                outcome: "Baseline captured and ready for escalation path selection.",
                recommendedTool: fallbackTool
              }
            ]
    },
    toolOutputs
  };
}

function formatTimestamp(date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(date);
}

function resolveAttemptId(attempt) {
  return (
    attempt?.attempt_id ??
    attempt?.id ??
    attempt?.attempt?.attempt_id ??
    attempt?.attempt?.id ??
    ""
  );
}

function normalizeEvidenceItems(attempt) {
  const evidenceRows = Array.isArray(attempt?.evidence)
    ? attempt.evidence
    : Array.isArray(attempt?.evidence_items)
      ? attempt.evidence_items
      : [];

  return evidenceRows
    .map((row, index) => {
      const text = String(row?.content_text ?? row?.text ?? "").trim();
      if (!text) {
        return null;
      }

      const timestampSource = row?.captured_at ?? row?.created_at ?? row?.updated_at ?? null;
      const when = timestampSource ? new Date(timestampSource) : new Date();
      return {
        id: row?.id ?? `restored-${index}`,
        timestamp: formatTimestamp(when),
        text
      };
    })
    .filter(Boolean);
}

function readResumeHint(attempt) {
  const metadata = attempt?.metadata ?? {};
  const evidenceRows = Array.isArray(attempt?.evidence)
    ? attempt.evidence
    : Array.isArray(attempt?.evidence_items)
      ? attempt.evidence_items
      : [];
  const firstEvidenceWithMeta = evidenceRows.find((row) => row?.metadata);
  const decisionId =
    attempt?.selected_decision_id ??
    attempt?.decision_id ??
    metadata?.decision_id ??
    firstEvidenceWithMeta?.metadata?.decision_id ??
    "";
  const activeTool =
    attempt?.active_tool ??
    metadata?.active_tool ??
    firstEvidenceWithMeta?.metadata?.tool ??
    "";

  return { decisionId, activeTool };
}

function normalizeText(value, maxChars) {
  return value.replace(/\s+/g, " ").trim().slice(0, maxChars);
}

function buildWorkingNote(selectedDecisionLabel, diagnosis, fix) {
  const lines = [];
  lines.push(`Branch: ${selectedDecisionLabel || "Not selected"}`);
  lines.push(`Diagnosis: ${normalizeText(diagnosis, MAX_DIAGNOSIS_CHARS) || "Pending diagnosis."}`);
  lines.push(`Fix: ${normalizeText(fix, MAX_FIX_CHARS) || "Pending remediation."}`);
  return lines.join("\n");
}

function LearningLabPage() {
  const { labId } = useParams();
  const signInUrl = getSignInUrl();
  const defaultLabId = "payroll-site-unreachable";
  const initialLabId = LOCAL_LAB_SCENARIOS[labId] ? labId : defaultLabId;
  const [resolvedLabId, setResolvedLabId] = useState(initialLabId);
  const [scenario, setScenario] = useState(LOCAL_LAB_SCENARIOS[initialLabId]);
  const backToModuleId = scenario?.moduleId || DEFAULT_MODULE_ID;
  const defaultToolTab = Object.keys(scenario?.toolOutputs ?? {})[0] || "ipconfig";

  const [attemptId, setAttemptId] = useState("");
  const [selectedDecisionId, setSelectedDecisionId] = useState("");
  const [activeToolTab, setActiveToolTab] = useState(defaultToolTab);
  const [diagnosis, setDiagnosis] = useState("");
  const [fix, setFix] = useState("");
  const [evidenceInput, setEvidenceInput] = useState("");
  const [evidenceItems, setEvidenceItems] = useState([]);
  const [copyStatus, setCopyStatus] = useState("idle");
  const [validationError, setValidationError] = useState("");
  const [isLabLoading, setIsLabLoading] = useState(true);
  const [labLoadError, setLabLoadError] = useState("");
  const [labLoadStatusCode, setLabLoadStatusCode] = useState(0);
  const [persistError, setPersistError] = useState("");
  const [isSyncingAttempt, setIsSyncingAttempt] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedTicketNote, setExportedTicketNote] = useState("");
  const [resumedAtLabel, setResumedAtLabel] = useState("");
  const skipNextAutosaveRef = useRef(false);

  const selectedDecision = useMemo(
    () => scenario.decision.options.find((option) => option.id === selectedDecisionId) ?? null,
    [scenario.decision.options, selectedDecisionId]
  );

  const ticketNoteFallback = useMemo(() => {
    const lines = [];
    lines.push(`Ticket: ${scenario.ticket}`);
    lines.push(`Scenario: ${scenario.title}`);
    lines.push(`Severity: ${scenario.severity}`);
    lines.push(`Requester: ${scenario.requester}`);
    lines.push("");
    lines.push("User Report:");
    lines.push(`- ${scenario.userQuote}`);
    lines.push("");
    lines.push("Branch Chosen:");
    lines.push(`- ${selectedDecision ? selectedDecision.label : "Not selected"}`);
    if (selectedDecision) {
      lines.push(`- Outcome: ${selectedDecision.outcome}`);
    }
    lines.push("");
    lines.push("Evidence Timeline:");
    if (evidenceItems.length === 0) {
      lines.push("- No evidence captured yet.");
    } else {
      evidenceItems.forEach((item) => lines.push(`- [${item.timestamp}] ${item.text}`));
    }
    lines.push("");
    lines.push("Diagnosis:");
    lines.push(normalizeText(diagnosis, MAX_DIAGNOSIS_CHARS) || "Pending diagnosis.");
    lines.push("");
    lines.push("Fix Applied:");
    lines.push(normalizeText(fix, MAX_FIX_CHARS) || "Pending remediation.");
    lines.push("");
    lines.push("Verification:");
    lines.push(`- ${scenario.verification || "Confirm service is stable and user impact is cleared."}`);

    return lines.join("\n");
  }, [diagnosis, evidenceItems, fix, scenario, selectedDecision]);

  const labLoadState = useMemo(
    () =>
      fromRequestFlags({
        isLoading: isLabLoading,
        error: labLoadError,
        loadingMessage: "Loading lab scenario..."
      }),
    [isLabLoading, labLoadError]
  );

  const attemptSyncState = useMemo(
    () =>
      fromRequestFlags({
        isLoading: isSyncingAttempt,
        error: persistError,
        loadingMessage: "Syncing attempt..."
      }),
    [isSyncingAttempt, persistError]
  );

  const exportState = useMemo(
    () =>
      fromRequestFlags({
        isLoading: isExporting,
        loadingMessage: "Exporting ticket note..."
      }),
    [isExporting]
  );

  const createNewAttempt = async (nextLabId, scenarioData) => {
    setIsLabLoading(true);
    setLabLoadError("");
    setLabLoadStatusCode(0);
    setPersistError("");
    setValidationError("");
    setCopyStatus("idle");

    try {
      const response = await createLabAttempt(nextLabId);
      const nextAttemptId = response?.attempt_id ?? response?.id;
      if (!nextAttemptId) {
        throw new Error("Attempt id missing from API response.");
      }

      setAttemptId(nextAttemptId);
      skipNextAutosaveRef.current = true;
      setSelectedDecisionId("");
      const initialToolTab = Object.keys(scenarioData?.toolOutputs ?? {})[0] || "ipconfig";
      setActiveToolTab(initialToolTab);
      setDiagnosis("");
      setFix("");
      setEvidenceInput("");
      setEvidenceItems([]);
      setExportedTicketNote("");
      setResumedAtLabel("");
    } catch (error) {
      setLabLoadError(error?.message || "Unable to start lab attempt.");
      setLabLoadStatusCode(error?.status ?? 0);
      setAttemptId("");
    } finally {
      setIsLabLoading(false);
    }
  };

  useEffect(() => {
    let canceled = false;

    const loadLabScenario = async () => {
      const fallbackLabId = LOCAL_LAB_SCENARIOS[labId] ? labId : defaultLabId;
      const fallbackScenario = LOCAL_LAB_SCENARIOS[fallbackLabId];
      const requestedLabId = labId ?? defaultLabId;
      const allowFallback = isLocalContentFallbackAllowed();
      let nextLabId = fallbackLabId;
      let nextScenario = fallbackScenario;
      let loadWarning = "";
      let loadStatusCode = 0;
      let shouldStartAttempt = true;

      if (!isApiLearningContentEnabled()) {
        if (!LOCAL_LAB_SCENARIOS[labId]) {
          loadWarning = `Unknown lab '${labId}'. Using fallback scenario.`;
        }
      } else {
        try {
          const apiLab = await getLabScenario(requestedLabId);
          assertLabScenarioShape(apiLab);
          nextLabId = apiLab?.slug ?? requestedLabId;
          nextScenario = normalizeApiLabScenario(apiLab, nextLabId);
        } catch (error) {
          const statusMessage = getStatusSpecificLoadMessage({
            error,
            resource: "lab",
            id: requestedLabId
          });
          loadStatusCode = error?.status ?? 0;
          if (allowFallback) {
            loadWarning = withFallbackMessage(statusMessage, fallbackLabId);
          } else {
            loadWarning = statusMessage;
            nextLabId = requestedLabId;
            nextScenario = buildUnavailableScenario(requestedLabId);
            shouldStartAttempt = false;
          }
        }
      }

      if (canceled) {
        return;
      }

      setResolvedLabId(nextLabId);
      setScenario(nextScenario);
      const shouldTryResume = isApiLearningContentEnabled();

      if (!shouldStartAttempt) {
        setAttemptId("");
        setSelectedDecisionId("");
        setDiagnosis("");
        setFix("");
        setEvidenceInput("");
        setEvidenceItems([]);
        setExportedTicketNote("");
        setResumedAtLabel("");
        setIsLabLoading(false);
      } else if (shouldTryResume) {
        try {
          const latestAttempt = await getLatestLabAttempt(nextLabId);
          assertLatestAttemptShape(latestAttempt);
          const latestAttemptId = resolveAttemptId(latestAttempt);
          if (latestAttemptId) {
            const restoredEvidence = normalizeEvidenceItems(latestAttempt);
            const resumeHint = readResumeHint(latestAttempt);
            const toolKeys = Object.keys(nextScenario.toolOutputs);
            const validDecision = nextScenario.decision.options.some(
              (option) => option.id === resumeHint.decisionId
            )
              ? resumeHint.decisionId
              : "";
            const validTool = toolKeys.includes(resumeHint.activeTool)
              ? resumeHint.activeTool
              : toolKeys[0] || "ipconfig";

            skipNextAutosaveRef.current = true;
            setAttemptId(latestAttemptId);
            setSelectedDecisionId(validDecision);
            setActiveToolTab(validTool);
            setDiagnosis(latestAttempt?.diagnosis_text ?? "");
            setFix(latestAttempt?.fix_text ?? "");
            setEvidenceInput("");
            setEvidenceItems(restoredEvidence);
            setExportedTicketNote(
              latestAttempt?.latest_export?.text ??
              latestAttempt?.export?.text ??
              latestAttempt?.export_text ??
              ""
            );

            const resumeAtSource =
              latestAttempt?.updated_at ??
              latestAttempt?.submitted_at ??
              latestAttempt?.started_at ??
              latestAttempt?.created_at;
            if (resumeAtSource) {
              setResumedAtLabel(formatTimestamp(new Date(resumeAtSource)));
            } else {
              setResumedAtLabel(formatTimestamp(new Date()));
            }

            setIsLabLoading(false);
            trackEvent("lab_attempt_resumed", {
              labId: nextLabId,
              attemptId: latestAttemptId,
              evidenceCount: restoredEvidence.length
            });
          } else {
            await createNewAttempt(nextLabId, nextScenario);
          }
        } catch (error) {
          const noAttemptYet = error?.status === 404;
          if (!noAttemptYet) {
            const resumeStatusMessage = getStatusSpecificLoadMessage({
              error,
              resource: "latest attempt",
              id: nextLabId
            });
            loadWarning = loadWarning
              ? `${loadWarning} ${resumeStatusMessage}`
              : resumeStatusMessage;
            loadStatusCode = error?.status ?? loadStatusCode;
          }
          await createNewAttempt(nextLabId, nextScenario);
        }
      } else {
        await createNewAttempt(nextLabId, nextScenario);
      }

      if (!canceled) {
        setLabLoadError(loadWarning);
        setLabLoadStatusCode(loadStatusCode);
      }
    };

    void loadLabScenario();
    return () => {
      canceled = true;
    };
  }, [defaultLabId, labId]);

  useEffect(() => {
    if (!scenario.toolOutputs[activeToolTab]) {
      setActiveToolTab(defaultToolTab);
    }
  }, [activeToolTab, defaultToolTab, scenario.toolOutputs]);

  useEffect(() => {
    if (!attemptId) {
      return;
    }

    if (skipNextAutosaveRef.current) {
      skipNextAutosaveRef.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      setIsSyncingAttempt(true);
      setPersistError("");

      try {
        await updateLabAttempt(attemptId, {
          diagnosis_text: normalizeText(diagnosis, MAX_DIAGNOSIS_CHARS) || null,
          fix_text: normalizeText(fix, MAX_FIX_CHARS) || null,
          state: "in_progress",
          metadata: {
            decision_id: selectedDecision?.id ?? null,
            active_tool: activeToolTab
          }
        });

        await upsertLabNote(
          attemptId,
          buildWorkingNote(selectedDecision?.label, diagnosis, fix)
        );
      } catch (error) {
        setPersistError(error?.message || "Unable to sync attempt updates.");
      } finally {
        setIsSyncingAttempt(false);
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [activeToolTab, attemptId, diagnosis, fix, selectedDecision]);

  const addEvidence = async () => {
    const normalized = normalizeText(evidenceInput, MAX_EVIDENCE_CHARS);
    if (!normalized) {
      setValidationError("Evidence line cannot be empty.");
      return;
    }

    if (!attemptId) {
      setValidationError("Attempt is not ready yet. Try again.");
      return;
    }

    if (evidenceItems.length >= MAX_EVIDENCE_ITEMS) {
      setValidationError(`Evidence limit reached (${MAX_EVIDENCE_ITEMS} items).`);
      return;
    }

    setIsSyncingAttempt(true);
    setPersistError("");

    try {
      const response = await addLabEvidence(attemptId, {
        source_type: "manual_note",
        content_text: normalized,
        metadata: {
          decision_id: selectedDecisionId || null,
          tool: activeToolTab
        }
      });

      const capturedAt = response?.captured_at ? new Date(response.captured_at) : new Date();
      setEvidenceItems((items) => [
        ...items,
        {
          id: response?.id ?? `${Date.now()}-${items.length}`,
          timestamp: formatTimestamp(capturedAt),
          text: normalized
        }
      ]);
      setEvidenceInput("");
      setValidationError("");
    } catch (error) {
      setPersistError(error?.message || "Unable to save evidence item.");
    } finally {
      setIsSyncingAttempt(false);
    }
  };

  const copyTicketNote = async () => {
    const normalizedDiagnosis = normalizeText(diagnosis, MAX_DIAGNOSIS_CHARS);
    const normalizedFix = normalizeText(fix, MAX_FIX_CHARS);

    if (!normalizedDiagnosis) {
      setValidationError("Diagnosis is required before export.");
      return;
    }

    if (!normalizedFix) {
      setValidationError("Fix Applied is required before export.");
      return;
    }

    if (!attemptId) {
      setValidationError("Attempt is not ready yet. Try again.");
      return;
    }

    setIsExporting(true);
    setValidationError("");
    setPersistError("");

    try {
      const response = await exportLabAttempt(attemptId);
      const exportText = response?.text && response.text.trim() ? response.text : ticketNoteFallback;
      setExportedTicketNote(exportText);
      await navigator.clipboard.writeText(exportText);
      setCopyStatus("copied");

      trackEvent("lab_export_copied", {
        labId: resolvedLabId,
        ticket: scenario.ticket,
        attemptId,
        evidenceCount: evidenceItems.length
      });
    } catch (error) {
      setCopyStatus("error");
      setPersistError(error?.message || "Unable to export ticket note.");
    } finally {
      setIsExporting(false);
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    }
  };

  const resetAttempt = async () => {
    await createNewAttempt(resolvedLabId, scenario);
  };

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Lab Runner: {scenario.title}</h1>
      <p>
        {scenario.tier} tier simulation for ticket {scenario.ticket}. Choose a branch, inspect outputs, and
        capture an evidence-ready conclusion.
      </p>
      <RequestBanner state={labLoadState} />
      <AccessStateNotice
        statusCode={labLoadStatusCode}
        contextLabel="this lab scenario"
        signInUrl={signInUrl}
      />
      <RequestBanner state={attemptSyncState} />
      <RequestBanner state={exportState} />
      {attemptId && !isLabLoading && !persistError ? (
        <p className="inline-status">
          Attempt {attemptId.slice(0, 8)} connected
          {resumedAtLabel ? ` - resumed ${resumedAtLabel}` : ""}
          {isSyncingAttempt ? " - syncing..." : ""}
        </p>
      ) : null}

      <section className="lab-layout">
        <article className="lab-panel console-card">
          <h2>Case File</h2>
          <dl className="case-grid">
            <dt>Severity</dt>
            <dd>{scenario.severity}</dd>
            <dt>Requester</dt>
            <dd>{scenario.requester}</dd>
            <dt>Ticket</dt>
            <dd>{scenario.ticket}</dd>
          </dl>

          <h3>User Quote</h3>
          <p className="quote-line">"{scenario.userQuote}"</p>

          <h3>Constraints</h3>
          <ul>
            {scenario.constraints.map((constraint) => (
              <li key={constraint}>{constraint}</li>
            ))}
          </ul>

          <h3>Known Good</h3>
          <p>{scenario.knownGood}</p>
        </article>

        <article className="lab-panel console-card">
          <h2>Branching Decision</h2>
          <p>{scenario.decision.prompt}</p>

          <div className="decision-options">
            {scenario.decision.options.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`decision-option ${selectedDecisionId === option.id ? "is-active" : ""}`}
                disabled={isLabLoading || Boolean(labLoadError) || !attemptId}
                onClick={() => {
                  setSelectedDecisionId(option.id);
                  setActiveToolTab(option.recommendedTool);
                  trackEvent("lab_branch_selected", {
                    labId: resolvedLabId,
                    ticket: scenario.ticket,
                    attemptId,
                    decisionId: option.id
                  });
                }}
              >
                <span>{option.label}</span>
                <small>{option.rationale}</small>
              </button>
            ))}
          </div>

          <div className="decision-result">
            {selectedDecision ? (
              <>
                <h3>Outcome</h3>
                <p>{selectedDecision.outcome}</p>
                <p>
                  Suggested next panel: <strong>{selectedDecision.recommendedTool}</strong>
                </p>
              </>
            ) : (
              <p>Select one path to reveal scenario outcome and recommended diagnostics.</p>
            )}
          </div>
        </article>

        <article className="lab-panel console-card">
          <h2>Simulated Tool Output</h2>
          <div className="tool-tabs" role="tablist" aria-label="Tool Output Tabs">
            {Object.keys(scenario.toolOutputs).map((tool) => (
              <button
                key={tool}
                type="button"
                id={`tool-tab-${tool}`}
                role="tab"
                aria-selected={activeToolTab === tool}
                aria-controls={`tool-panel-${tool}`}
                className={`tool-tab ${activeToolTab === tool ? "is-active" : ""}`}
                disabled={isLabLoading || Boolean(labLoadError)}
                onClick={() => setActiveToolTab(tool)}
              >
                {tool}
              </button>
            ))}
          </div>

          <pre
            className="tool-output"
            id={`tool-panel-${activeToolTab}`}
            role="tabpanel"
            aria-labelledby={`tool-tab-${activeToolTab}`}
            tabIndex={0}
            aria-live="polite"
          >
            {(scenario.toolOutputs[activeToolTab] || scenario.toolOutputs[defaultToolTab] || []).join("\n")}
          </pre>
        </article>
      </section>

      <section className="workspace-cards">
        <article className="console-card">
          <h2>Diagnosis</h2>
          <label className="sr-only" htmlFor="diagnosis-input">
            Diagnosis
          </label>
          <textarea
            id="diagnosis-input"
            className="lab-textarea"
            value={diagnosis}
            maxLength={MAX_DIAGNOSIS_CHARS}
            disabled={isLabLoading || Boolean(labLoadError) || !attemptId}
            onChange={(event) => {
              setDiagnosis(event.target.value);
              setValidationError("");
            }}
            placeholder="Summarize the likely root cause."
          />
          <p className="field-help">
            {diagnosis.length}/{MAX_DIAGNOSIS_CHARS}
          </p>
        </article>

        <article className="console-card">
          <h2>Fix Applied</h2>
          <label className="sr-only" htmlFor="fix-input">
            Fix Applied
          </label>
          <textarea
            id="fix-input"
            className="lab-textarea"
            value={fix}
            maxLength={MAX_FIX_CHARS}
            disabled={isLabLoading || Boolean(labLoadError) || !attemptId}
            onChange={(event) => {
              setFix(event.target.value);
              setValidationError("");
            }}
            placeholder="Document the remediation steps."
          />
          <p className="field-help">
            {fix.length}/{MAX_FIX_CHARS}
          </p>
        </article>
      </section>

      <section className="workspace-cards">
        <article className="console-card">
          <h2>Evidence Capture</h2>
          <div className="evidence-input-row">
            <label className="sr-only" htmlFor="evidence-input">
              Evidence line
            </label>
            <input
              id="evidence-input"
              className="lab-input"
              value={evidenceInput}
              maxLength={MAX_EVIDENCE_CHARS}
              disabled={isLabLoading || Boolean(labLoadError) || !attemptId}
              onChange={(event) => {
                setEvidenceInput(event.target.value);
                setValidationError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void addEvidence();
                }
              }}
              placeholder="Add evidence line (tool result, finding, or test)."
            />
            <button
              type="button"
              className="lab-action"
              disabled={isLabLoading || Boolean(labLoadError) || !attemptId}
              onClick={() => void addEvidence()}
            >
              Add
            </button>
          </div>
          <p className="field-help">
            {evidenceInput.length}/{MAX_EVIDENCE_CHARS} chars, {evidenceItems.length}/{MAX_EVIDENCE_ITEMS} items
          </p>
          <ul className="evidence-list">
            {evidenceItems.length === 0 ? (
              <li>No evidence captured yet.</li>
            ) : (
              evidenceItems.map((item) => <li key={item.id}>[{item.timestamp}] {item.text}</li>)
            )}
          </ul>
        </article>

        <article className="console-card">
          <h2>Back to Module</h2>
          <p>
            <Link className="route-link" to={`/learning/module/${backToModuleId}`}>
              Return to module
            </Link>
          </p>
          <button
            type="button"
            className="lab-action reset-action"
            disabled={isLabLoading}
            onClick={() => void resetAttempt()}
          >
            Reset Attempt
          </button>
        </article>
      </section>

      <article className="console-card">
        <div className="ticket-note-header">
          <h2>Generated Ticket Note</h2>
          <button
            type="button"
            className="lab-action"
            disabled={isLabLoading || Boolean(labLoadError) || !attemptId || isExporting}
            onClick={() => void copyTicketNote()}
          >
            {isExporting ? "Exporting..." : copyStatus === "copied" ? "Copied" : "Copy"}
          </button>
        </div>
        {validationError ? (
          <p className="copy-error" role="status" aria-live="polite">
            {validationError}
          </p>
        ) : null}
        {copyStatus === "error" ? (
          <p className="copy-error" role="status" aria-live="polite">
            Clipboard copy failed. Copy manually below.
          </p>
        ) : null}
        {copyStatus === "copied" ? (
          <p className="copy-success" role="status" aria-live="polite">
            Ticket note copied to clipboard.
          </p>
        ) : null}
        <pre className="ticket-note-output">{exportedTicketNote || ticketNoteFallback}</pre>
      </article>
    </>
  );
}

export default LearningLabPage;
