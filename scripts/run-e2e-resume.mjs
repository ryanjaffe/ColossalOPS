import { chromium } from "playwright";

const targetUrl = process.argv[2];

if (!targetUrl) {
  console.error("Missing URL argument. Usage: node scripts/run-e2e-resume.mjs <url>");
  process.exit(1);
}

function jsonResponse(status, payload) {
  return {
    status,
    contentType: "application/json",
    body: JSON.stringify(payload)
  };
}

function mockApiRoutes(page) {
  page.route("**/api/health", async (route) => {
    await route.fulfill(jsonResponse(200, { status: "ok" }));
  });

  page.route("**/api/modules", async (route) => {
    await route.fulfill(
      jsonResponse(200, [
        {
          id: "networking-primitives",
          slug: "networking-primitives",
          title: "Networking Primitives",
          tier: "networking",
          status: "published",
          version: 1
        },
        {
          id: "services-core",
          slug: "services-core",
          title: "Services Core",
          tier: "services",
          status: "published",
          version: 1
        }
      ])
    );
  });

  page.route("**/api/modules/networking-primitives", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        id: "networking-primitives",
        slug: "networking-primitives",
        title: "Networking Primitives",
        tier: "networking",
        status: "published",
        version: 1,
        sections: [
          {
            id: "networking-primitives-s01",
            order_index: 1,
            heading: "IP / DNS checks",
            section_type: "explanation",
            body_markdown: "- Confirm DNS resolution path\n- Compare to known-good endpoint"
          }
        ]
      })
    );
  });

  page.route("**/api/labs/payroll-site-unreachable", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        id: "payroll-site-unreachable",
        slug: "payroll-site-unreachable",
        title: "User can't reach payroll site",
        module_id: "networking-primitives",
        case_file: {
          tier: "Troubleshooting",
          severity: "High",
          requester: "Finance - Jenna T.",
          ticket: "INC-4821",
          user_quote: "Payroll portal times out from my desk.",
          constraints: ["No reboot during payroll window."],
          known_good: "Another user can access from VLAN-20.",
          verification: "Confirm payroll loads from workstation by name."
        },
        branching: {
          prompt: "What is your first move?",
          options: [
            {
              id: "dns-first",
              label: "Check DNS resolution first",
              rationale: "Name-based failures often point to DNS path.",
              outcome: "Internal resolver returns NXDOMAIN while public resolver succeeds.",
              recommended_tool: "nslookup"
            }
          ]
        },
        tool_outputs: {
          ipconfig: ["IPv4: 10.20.14.56"],
          nslookup: ["*** payroll.company.local: Non-existent domain"],
          logs: ["DNS forwarder timeout for payroll.company.local"]
        }
      })
    );
  });

  page.route("**/api/labs/payroll-site-unreachable/attempts/latest", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        attempt_id: "attempt-resume-4821",
        diagnosis_text: "Internal DNS resolver path issue.",
        fix_text: "Corrected forwarder and flushed resolver cache.",
        metadata: {
          decision_id: "dns-first",
          active_tool: "nslookup"
        },
        evidence: [
          {
            id: "ev-1",
            captured_at: "2026-02-17T16:10:00Z",
            content_text: "nslookup internal resolver returned NXDOMAIN",
            metadata: { decision_id: "dns-first", tool: "nslookup" }
          },
          {
            id: "ev-2",
            captured_at: "2026-02-17T16:11:00Z",
            content_text: "public resolver returned expected A record",
            metadata: { decision_id: "dns-first", tool: "nslookup" }
          }
        ],
        latest_export: {
          text: "Issue summary:\nDNS path failure\n\nFix applied:\nForwarder corrected"
        },
        updated_at: "2026-02-17T16:12:00Z"
      })
    );
  });

  page.route("**/api/labs/*/attempts", async (route) => {
    await route.fulfill(
      jsonResponse(201, {
        attempt_id: "attempt-created-fallback",
        state: "in_progress",
        started_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/*", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        attempt_id: "attempt-resume-4821",
        state: "in_progress",
        updated_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/*/note", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        attempt_id: "attempt-resume-4821",
        updated_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/*/evidence", async (route) => {
    await route.fulfill(
      jsonResponse(201, {
        id: "ev-new",
        captured_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/**/export**", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        text: "Issue summary:\nresume export"
      })
    );
  });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

try {
  await mockApiRoutes(page);

  await page.goto(targetUrl, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /Learning Module/i }).waitFor();
  await page.getByRole("link", { name: "Services Core" }).waitFor();

  await page.getByRole("link", { name: /networking: payroll unreachable/i }).click();
  await page.waitForURL("**/learning/lab/payroll-site-unreachable");
  await page.getByRole("heading", { name: /Lab Runner:/i }).waitFor();

  await page.getByText(/resumed/i).waitFor();
  const diagnosis = await page.getByLabel("Diagnosis").inputValue();
  const fix = await page.getByLabel("Fix Applied").inputValue();
  if (!diagnosis.includes("DNS resolver")) {
    throw new Error("Expected diagnosis to be hydrated from latest attempt.");
  }
  if (!fix.includes("forwarder")) {
    throw new Error("Expected fix text to be hydrated from latest attempt.");
  }

  const evidenceCount = await page.locator(".evidence-list li").count();
  if (evidenceCount < 2) {
    throw new Error("Expected hydrated evidence items from latest attempt.");
  }

  await page.reload({ waitUntil: "networkidle" });
  await page.getByText(/resumed/i).waitFor();
  const diagnosisAfterReload = await page.getByLabel("Diagnosis").inputValue();
  if (!diagnosisAfterReload.includes("DNS resolver")) {
    throw new Error("Expected resumed diagnosis after refresh.");
  }

  console.log("Resume E2E passed: latest attempt restored and persisted across refresh.");
} finally {
  await context.close();
  await browser.close();
}
