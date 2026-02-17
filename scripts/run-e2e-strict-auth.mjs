import { chromium } from "playwright";

const targetUrl = process.argv[2];

if (!targetUrl) {
  console.error("Missing URL argument. Usage: node scripts/run-e2e-strict-auth.mjs <url>");
  process.exit(1);
}

function jsonResponse(status, payload) {
  return {
    status,
    contentType: "application/json",
    body: JSON.stringify(payload)
  };
}

async function fulfillUnauthorized(route) {
  await route.fulfill(
    jsonResponse(401, {
      error: {
        code: "unauthorized",
        message: "Unauthorized",
        request_id: "req-e2e-strict-auth"
      }
    })
  );
}

function mockUnauthorizedApi(page) {
  page.route("**/api/health", async (route) => {
    await route.fulfill(jsonResponse(200, { status: "ok" }));
  });

  page.route("**/api/modules", fulfillUnauthorized);
  page.route("**/api/modules/*", fulfillUnauthorized);
  page.route("**/api/labs/*/attempts/latest", fulfillUnauthorized);
  page.route("**/api/labs/*/attempts", fulfillUnauthorized);
  page.route("**/api/labs/*", fulfillUnauthorized);
  page.route("**/api/lab-attempts/*", fulfillUnauthorized);
  page.route("**/api/lab-attempts/*/evidence", fulfillUnauthorized);
  page.route("**/api/lab-attempts/*/note", fulfillUnauthorized);
  page.route("**/api/lab-attempts/**/export**", fulfillUnauthorized);
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

try {
  mockUnauthorizedApi(page);

  await page.goto(targetUrl, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Learning Module" }).waitFor();
  await page.getByText("Structured content is unavailable.").waitFor();
  await page.getByText("Sign-in required to continue this module.").waitFor();
  await page.getByRole("button", { name: "Sign In" }).waitFor();

  const moduleBody = await page.locator("body").innerText();
  if (moduleBody.includes("Showing local fallback")) {
    throw new Error("Strict mode should not present local fallback messaging on module page.");
  }

  await page.goto(`${targetUrl}/learning/lab/payroll-site-unreachable`, {
    waitUntil: "networkidle"
  });
  await page.getByRole("heading", { name: /Lab Runner: Lab unavailable:/i }).waitFor();
  await page.getByText("Sign-in required to continue this lab scenario.").waitFor();

  const hasAttemptConnected = await page.getByText(/Attempt .* connected/i).isVisible().catch(() => false);
  if (hasAttemptConnected) {
    throw new Error("Strict mode unauthorized lab should not create or attach an attempt.");
  }

  const labBody = await page.locator("body").innerText();
  if (labBody.includes("Showing local fallback")) {
    throw new Error("Strict mode should not present local fallback messaging on lab page.");
  }

  console.log("Strict-auth E2E passed: API mode fail-closed without local fallback.");
} finally {
  await context.close();
  await browser.close();
}
