# Sprint 1 - T10 Demo and Exit Review

## Date
- 2026-02-16

## Scope Under Review
- Thin slice loop: module -> lab -> evidence -> export

## Demo Script (Target: 8-10 minutes)

1. Open app shell and module route
- Route: `/learning/module/networking-primitives`
- Show:
  - App shell regions (left nav, command bar, instruments drawer)
  - Section navigation with URL hash sync and active highlight
  - Module completion toggle (persisted per `moduleId`)

2. Move from module to lab
- Click `Open lab scenario`
- Route: `/learning/lab/payroll-site-unreachable`

3. Run lab scenario
- Show:
  - Case file panel (severity, requester, ticket, constraints, known good)
  - Branching decision selection
  - Simulated tool tabs (`ipconfig`, `nslookup`, `logs`)

4. Capture working notes
- Enter:
  - Diagnosis text
  - Fix text
  - 2-3 evidence lines
- Verify timestamped evidence entries appear

5. Export escalation note
- Show generated ticket note block includes:
  - Ticket metadata
  - Branch outcome
  - Evidence timeline
  - Diagnosis
  - Fix
  - Verification line
- Click `Copy` and confirm status feedback

6. Verify persistence
- Refresh lab route
- Confirm branch/tool/diagnosis/fix/evidence state restored from `localStorage`

## Exit Criteria Assessment

1. User can complete primary flow without dead ends.
- Status: PASS
- Evidence: module route links to lab; lab supports decision, evidence capture, and generated export text.

2. Exported ticket note is readable and usable for escalation.
- Status: PASS
- Evidence: structured text export is generated and copyable from lab page.

3. No P0/P1 bugs in thin-slice path.
- Status: PASS (with one environment caveat)
- Evidence: production build passes; flow renders and functions end-to-end.
- Caveat: Lighthouse headless reports `NO_FCP` in this environment, but reports are still generated and axe checks pass.

4. Deferred areas remain unimplemented or non-interactive stubs.
- Status: PASS
- Evidence: runbooks/tools/docs/search/admin routes are placeholders and explicitly deferred.

## QA Evidence Snapshot

- `npm run build`: PASS
- `npm run a11y:check`: PASS pipeline
  - axe: 0 violations (`reports/axe-report.json`)
  - Lighthouse: report artifacts generated with `NO_FCP` caveat in this environment

## Decision
- Sprint 1 thin slice is accepted for demo/exit, with documented Lighthouse environment caveat tracked for follow-up.

## Follow-Up Actions

1. Investigate root cause of Lighthouse `NO_FCP` in CI/headless environment and remove wrapper-based exception when stable.
2. Begin backend integration for module/lab state and export endpoints (replace localStorage path).
