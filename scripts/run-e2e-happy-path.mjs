import { chromium } from "playwright";

const targetUrl = process.argv[2];

if (!targetUrl) {
  console.error("Missing URL argument. Usage: node scripts/run-e2e-happy-path.mjs <url>");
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
  let evidenceCounter = 0;

  page.route("**/api/health", async (route) => {
    await route.fulfill(jsonResponse(200, { status: "ok" }));
  });

  page.route("**/api/modules/*/progress/complete", async (route) => {
    const moduleId = route.request().url().split("/modules/")[1]?.split("/")[0] ?? "unknown";
    await route.fulfill(
      jsonResponse(200, {
        module_id: decodeURIComponent(moduleId),
        status: "completed",
        completed_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/labs/*/attempts", async (route) => {
    const labId = route.request().url().split("/labs/")[1]?.split("/")[0] ?? "unknown";
    await route.fulfill(
      jsonResponse(201, {
        attempt_id: `attempt-${decodeURIComponent(labId)}`,
        lab_id: decodeURIComponent(labId),
        state: "in_progress",
        started_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/*/evidence", async (route) => {
    evidenceCounter += 1;
    await route.fulfill(
      jsonResponse(201, {
        id: `evidence-${evidenceCounter}`,
        attempt_id: "attempt-payroll-site-unreachable",
        captured_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/*/note", async (route) => {
    const body = route.request().postDataJSON();
    await route.fulfill(
      jsonResponse(200, {
        attempt_id: "attempt-payroll-site-unreachable",
        content_text: body?.content_text ?? "",
        updated_at: new Date().toISOString()
      })
    );
  });

  page.route("**/api/lab-attempts/**/export**", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        attempt_id: "attempt-payroll-site-unreachable",
        format: "ticket-note",
        generated_at: new Date().toISOString(),
        text: [
          "Issue summary:",
          "DNS resolution path issue.",
          "",
          "Fix applied:",
          "Corrected internal resolver forwarding."
        ].join("\n"),
        metadata: {
          evidence_count: evidenceCounter
        }
      })
    );
  });

  page.route("**/api/lab-attempts/*", async (route) => {
    await route.fulfill(
      jsonResponse(200, {
        attempt_id: "attempt-payroll-site-unreachable",
        state: "in_progress",
        submitted_at: null
      })
    );
  });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

try {
  await mockApiRoutes(page);

  await page.goto(targetUrl, {
    waitUntil: "networkidle"
  });
  await page.getByRole("heading", { name: /Learning Module/i }).waitFor();

  const reducedMotionToggle = page.getByRole("checkbox", { name: "Reduced Motion" });
  await reducedMotionToggle.check();
  await page.waitForTimeout(100);
  const reducedMotionAttr = await page.evaluate(
    () => document.documentElement.dataset.reducedMotion
  );
  if (reducedMotionAttr !== "true") {
    throw new Error("Reduced motion toggle did not set document state.");
  }

  await page.getByRole("link", { name: /networking: payroll unreachable/i }).click();
  await page.waitForURL("**/learning/lab/payroll-site-unreachable");
  await page.getByRole("heading", { name: /Lab Runner:/i }).waitFor();

  await page.getByRole("button", { name: /check dns resolution first/i }).click();
  await page.getByLabel("Diagnosis").fill(
    "Likely internal DNS resolver path issue for payroll hostname."
  );
  await page.getByLabel("Fix Applied").fill(
    "Updated forwarding path and flushed local resolver cache."
  );

  await page.getByLabel("Evidence line").fill("nslookup internal resolver returned NXDOMAIN");
  await page.getByRole("button", { name: "Add" }).click();
  await page.getByLabel("Evidence line").fill("public resolver returned expected A record");
  await page.getByRole("button", { name: "Add" }).click();

  await page.getByRole("button", { name: "Copy" }).click();
  await page.locator(".ticket-note-output").waitFor();
  const copySuccessLocator = page.locator(".copy-success");
  const copyErrorLocator = page.locator(".copy-error");
  await Promise.race([
    copySuccessLocator.waitFor({ state: "visible", timeout: 5000 }).catch(() => null),
    copyErrorLocator.waitFor({ state: "visible", timeout: 5000 }).catch(() => null)
  ]);
  const copySuccessVisible = await copySuccessLocator.isVisible();
  const copyErrorVisible = await copyErrorLocator.isVisible();
  if (!copySuccessVisible && !copyErrorVisible) {
    throw new Error("Copy/export action did not produce status feedback.");
  }

  const noteText = await page.locator(".ticket-note-output").innerText();
  const hasExportPayload = noteText.includes("Issue summary:") && noteText.includes("Fix applied:");
  const hasFallbackPayload = noteText.includes("Ticket:") && noteText.includes("Evidence Timeline:");

  if (!hasExportPayload && !hasFallbackPayload) {
    throw new Error("Ticket note output missing expected export/fallback structure.");
  }

  console.log("Happy-path E2E passed: module -> lab -> evidence -> export.");
} finally {
  await context.close();
  await browser.close();
}
