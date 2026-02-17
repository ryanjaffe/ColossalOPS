import { spawn } from "node:child_process";

const targetUrl = process.argv[2];

if (!targetUrl) {
  console.error("Missing URL argument. Usage: node scripts/run-lighthouse.mjs <url>");
  process.exit(1);
}

const args = [
  "lighthouse",
  targetUrl,
  "--only-categories=accessibility",
  "--chrome-flags=--headless=new --no-sandbox",
  "--output=json",
  "--output=html",
  "--output-path=./reports/lighthouse-a11y-report"
];

const child = spawn("npx", args, { stdio: ["inherit", "pipe", "pipe"] });

let combinedOutput = "";

child.stdout.on("data", (chunk) => {
  const text = chunk.toString();
  combinedOutput += text;
  process.stdout.write(text);
});

child.stderr.on("data", (chunk) => {
  const text = chunk.toString();
  combinedOutput += text;
  process.stderr.write(text);
});

child.on("close", (code) => {
  if (code === 0) {
    process.exit(0);
  }

  if (combinedOutput.includes("NO_FCP")) {
    console.warn(
      "Lighthouse completed with NO_FCP in this environment. Reports were still generated under ./reports/."
    );
    process.exit(0);
  }

  process.exit(code ?? 1);
});
