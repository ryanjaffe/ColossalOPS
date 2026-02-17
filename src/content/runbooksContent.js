const RUNBOOKS = [
  {
    id: "triage-dns-timeout",
    title: "Triage DNS Timeout",
    category: "Networking",
    status: "published",
    updatedAt: "2026-02-14",
    relatedLabId: "payroll-site-unreachable",
    tags: ["dns", "timeout", "resolver"],
    summary: "Step-by-step process for DNS timeout incidents.",
    steps: [
      "Confirm affected hosts and shared network segment.",
      "Run name lookup against primary and secondary resolvers.",
      "Collect resolver logs and escalation-ready evidence notes."
    ]
  },
  {
    id: "stabilize-vpn-auth-loop",
    title: "Stabilize VPN Auth Loop",
    category: "Access",
    status: "published",
    updatedAt: "2026-02-15",
    relatedLabId: "vpn-auth-loop-remote",
    tags: ["vpn", "auth", "token", "remote"],
    summary: "Contain and resolve repeated VPN authentication loops.",
    steps: [
      "Validate endpoint time sync and token validity window.",
      "Review conditional access result and MFA challenge logs.",
      "Confirm stable reconnect and document verification period."
    ]
  },
  {
    id: "recover-ssl-certificate-warning",
    title: "Recover SSL Certificate Warning",
    category: "Security",
    status: "published",
    updatedAt: "2026-02-11",
    relatedLabId: "",
    tags: ["tls", "certificate", "browser", "security"],
    summary: "Workflow for trust warnings and certificate mismatch incidents.",
    steps: [
      "Capture exact warning text and certificate subject/SAN values.",
      "Validate endpoint certificate chain and intermediate trust.",
      "Confirm corrected certificate and browser trust after deployment."
    ]
  },
  {
    id: "triage-printer-spooler-failure",
    title: "Triage Printer Spooler Failure",
    category: "Endpoints",
    status: "draft",
    updatedAt: "2026-02-16",
    relatedLabId: "",
    tags: ["printer", "spooler", "driver", "endpoint"],
    summary: "Isolate spooler crashes versus queue/driver issues on endpoints.",
    steps: [
      "Check spooler service health and crash events.",
      "Clear blocked queue jobs and retest with known-good driver.",
      "Document endpoint-specific remediation and escalation packet."
    ]
  }
];

function getAllRunbooks() {
  return RUNBOOKS;
}

function getRunbookById(runbookId) {
  return RUNBOOKS.find((runbook) => runbook.id === runbookId) ?? null;
}

function getDefaultRunbookId() {
  return RUNBOOKS[0]?.id ?? "triage-dns-timeout";
}

export { getAllRunbooks, getDefaultRunbookId, getRunbookById };
