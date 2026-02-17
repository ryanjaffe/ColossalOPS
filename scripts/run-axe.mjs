import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";

const targetUrl = process.argv[2];

if (!targetUrl) {
  console.error("Missing URL argument. Usage: node scripts/run-axe.mjs <url>");
  process.exit(1);
}

const reportsDir = path.resolve("reports");
const reportPath = path.join(reportsDir, "axe-report.json");

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

try {
  await page.goto(targetUrl, { waitUntil: "networkidle" });

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();

  await fs.mkdir(reportsDir, { recursive: true });
  await fs.writeFile(reportPath, JSON.stringify(results, null, 2), "utf8");

  const violationCount = results.violations.length;
  console.log(`axe scan complete. Violations: ${violationCount}`);
  console.log(`Report: ${reportPath}`);

  if (violationCount > 0) {
    for (const violation of results.violations) {
      console.log(`- ${violation.id}: ${violation.help} (${violation.impact ?? "unknown impact"})`);
    }
    process.exit(2);
  }
} finally {
  await context.close();
  await browser.close();
}
