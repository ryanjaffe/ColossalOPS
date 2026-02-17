# Accessibility Checks

## Automated Checks

Run full local accessibility checks:

```bash
npm run a11y:check
```

This command will:
1. Build the app.
2. Start preview server on `127.0.0.1:4173`.
3. Run Playwright + axe checks (WCAG 2 A/AA tags).
4. Run Lighthouse accessibility audit.

## Individual Commands

```bash
npm run a11y:axe
npm run a11y:lighthouse
```

Lighthouse output is written to:
- `reports/lighthouse-a11y-report.html`
- `reports/lighthouse-a11y-report.json`

axe output is written to:
- `reports/axe-report.json`

## Notes
- `a11y:check` expects Chrome/Chromium to be available for Lighthouse.
- First-time Playwright setup may require:
```bash
npx playwright install chromium
```
- In some headless/sandboxed environments, Lighthouse may report `NO_FCP`.
  The wrapper keeps the pipeline running and still writes report artifacts for inspection.
- If clipboard tests fail in manual QA, verify browser permissions and secure context.

## Stable Gate Policy

- `axe` is a hard gate. Any accessibility violation from `npm run a11y:axe` fails the workflow.
- Lighthouse accessibility audit is also a gate, except for the known `NO_FCP` environment condition.
- `NO_FCP` is treated as environment-only. When it appears, the run is marked warning-only and report artifacts are still required for review.
- Any Lighthouse failure other than `NO_FCP` fails the workflow.
- This policy is defined for Sprint 2/3 closeout and must be revisited if CI/browser runtime changes.

## CI

GitHub Actions workflow:
- `/Users/ryan/Documents/CODEX/ColossalOPS/.github/workflows/a11y-check.yml`

Triggers:
- Pull requests
- Manual dispatch

The workflow runs:
1. `npm ci`
2. `npx playwright install --with-deps chromium`
3. `npm run a11y:check`

Report artifacts are uploaded as `accessibility-reports` from `reports/` on every run.

Required status check for branch protection:
- `Accessibility Check / Axe + Lighthouse`
