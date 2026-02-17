const DOCS = [
  {
    id: "dns-triage-quickstart",
    title: "DNS Triage Quickstart",
    category: "Networking",
    status: "published",
    updatedAt: "2026-02-14",
    tags: ["dns", "triage", "resolver", "name resolution"],
    summary: "Fast workflow for isolating DNS failures before escalation.",
    body: [
      "Confirm scope first: one user, one subnet, or org-wide impact.",
      "Compare resolver behavior with internal and known-good external lookups.",
      "Capture output with timestamp, resolver IP, and queried FQDN."
    ]
  },
  {
    id: "vpn-auth-failure-patterns",
    title: "VPN Auth Failure Patterns",
    category: "Identity",
    status: "published",
    updatedAt: "2026-02-15",
    tags: ["vpn", "auth", "mfa", "token"],
    summary: "Common causes of repeated VPN sign-in prompts and quick checks.",
    body: [
      "Check endpoint clock drift before deeper auth troubleshooting.",
      "Review MFA prompts and conditional access failures for exact error codes.",
      "Validate split DNS and callback domains over tunnel routes."
    ]
  },
  {
    id: "certificate-warning-first-response",
    title: "Certificate Warning First Response",
    category: "Security",
    status: "published",
    updatedAt: "2026-02-12",
    tags: ["tls", "certificate", "browser", "trust"],
    summary: "First-response checklist for certificate trust and mismatch warnings.",
    body: [
      "Capture browser warning details and impacted FQDN.",
      "Validate certificate SAN, issuer chain, and expiration dates.",
      "Confirm warning clears after certificate deployment and trust propagation."
    ]
  },
  {
    id: "printer-spooler-sanity-checks",
    title: "Printer Spooler Sanity Checks",
    category: "Endpoints",
    status: "draft",
    updatedAt: "2026-02-16",
    tags: ["printer", "spooler", "driver", "queue"],
    summary: "Quick checks for printer spooler service instability on endpoints.",
    body: [
      "Review spooler service status and recent crash logs.",
      "Clear stuck queue jobs and validate driver package health.",
      "Document reproducibility and escalation-ready endpoint details."
    ]
  }
];

function getAllDocs() {
  return DOCS;
}

function getDocById(docId) {
  return DOCS.find((doc) => doc.id === docId) ?? null;
}

function getDefaultDocId() {
  return DOCS[0]?.id ?? "dns-triage-quickstart";
}

export { getAllDocs, getDefaultDocId, getDocById };
