# Sprint 2 - Exit Review

## Date
- 2026-02-17

## Scope Under Review
- API-backed learning loop hardening:
  - module -> lab -> evidence -> export
  - resume hydration
  - strict fail-closed API mode behavior

## Delivered in Sprint 2

1. API contract integration across learning loop.
- `POST /api/modules/{moduleId}/progress/complete`
- `GET /api/modules`
- `GET /api/modules/{moduleId}`
- `GET /api/labs/{labId}`
- `GET /api/labs/{labId}/attempts/latest`
- `POST /api/labs/{labId}/attempts`
- `PATCH /api/lab-attempts/{attemptId}`
- `POST /api/lab-attempts/{attemptId}/evidence`
- `PUT /api/lab-attempts/{attemptId}/note`
- `GET /api/lab-attempts/{attemptId}/export?format=ticket-note`

2. Resume and persistence stabilization.
- Latest attempt hydration for decision/tool/diagnosis/fix/evidence/export.
- Autosave behavior retained for attempt updates and working note.

3. Content pipeline and scenario reuse.
- Structured generated content validated before build.
- Additional troubleshooting lab scenario delivered on shared lab engine.

4. UX hardening.
- Loading/error banners for API touchpoints.
- Auth/forbidden notices (`401` and `403`) with sign-in redirect affordance.
- Guardrails: evidence limits, input validation, reset attempt flow.

5. Quality gates.
- Isolated E2E build outputs for parallel-safe checks.
- Added strict API fail-closed E2E gate.
- CI workflow updated to run:
  - `npm run e2e:check`
  - `npm run e2e:resume:check`
  - `npm run e2e:strict:check`

## Exit Criteria Assessment

1. API-backed learning loop works end-to-end.
- Status: PASS
- Evidence: module/lab/evidence/export operations run through API client and validators.

2. Resume flow is stable across refresh/re-entry.
- Status: PASS
- Evidence: latest-attempt hydration path and resume E2E pass.

3. Strict API mode does not silently fall back in production-like configuration.
- Status: PASS
- Evidence: `VITE_USE_API_CONTENT=true` + `VITE_API_CONTENT_ALLOW_FALLBACK=false` strict E2E pass.

4. Quality checks are enforced in CI workflow.
- Status: PASS
- Evidence: workflow includes happy-path, resume, and strict checks.

## QA Evidence Snapshot

- `npm run build`: PASS
- `npm run e2e:check`: PASS
- `npm run e2e:resume:check`: PASS
- `npm run e2e:strict:check`: PASS

## Remaining Items

1. Branch protection rules are still manual repo configuration.
- Status: OPEN (manual)
- Required: enforce default-branch required checks/review policy in GitHub settings.

2. Lighthouse `NO_FCP` gate policy is now resolved.
- Status: CLOSED (policy decided)
- Resolution: `NO_FCP` is classified as environment-only; `axe` remains hard gate and Lighthouse remains hard gate for non-`NO_FCP` failures.
- Reference: `ACCESSIBILITY.md` stable gate policy and `scripts/run-lighthouse.mjs`.

3. Deferred product surfaces remain out of Sprint 2 scope.
- Status: DEFERRED
- Areas: search, admin, tools, runbooks expansion.

## Decision
- Sprint 2 learning-loop hardening scope is accepted as complete for code and docs in this repository.
- Manual repository governance continues as the only tracked open external item.

## Follow-Up Actions

1. Apply branch protection settings on default branch and require the `Accessibility Check` workflow.
2. Start Sprint 3 planning for deferred surfaces and expanded workflows.
