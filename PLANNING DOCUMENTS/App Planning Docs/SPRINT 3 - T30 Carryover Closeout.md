# Sprint 3 - T30 Carryover Closeout

## Date
- 2026-02-17

## Scope
- Close Sprint 2 carryover items:
1. Branch protection enforcement on default branch.
2. Lighthouse `NO_FCP` gate policy decision.

## Decision: Lighthouse `NO_FCP` Handling

- Decision: Treat `NO_FCP` as environment-only for current CI/headless runtime.
- Gate posture:
1. `axe` remains hard-fail.
2. Lighthouse failures hard-fail except `NO_FCP`.
3. `NO_FCP` is warning-only if Lighthouse artifacts are generated.
- Reference implementation:
1. `scripts/run-lighthouse.mjs`
2. `ACCESSIBILITY.md` "Stable Gate Policy"

## Branch Protection Manual Runbook (GitHub)

Repository admin must configure default branch protection with the following minimum settings:

1. Require a pull request before merging.
2. Require approvals:
- Minimum approvals: 1
- Dismiss stale approvals on new commits: enabled
3. Require status checks before merging:
- Require branches to be up to date: enabled
- Required checks:
  - `Accessibility Check / Axe + Lighthouse`
4. Restrict force pushes and deletions on the protected branch.
5. Include administrators in enforcement.

## Verification Checklist

After settings are applied:

1. Open a PR that intentionally fails `npm run a11y:axe` and verify merge is blocked.
2. Open a PR where Lighthouse emits only `NO_FCP` and verify check reports warning behavior with artifacts uploaded.
3. Open a PR with all checks passing and verify merge is allowed.

## Status

- Lighthouse gate policy: COMPLETE (documented and implemented).
- Branch protection enforcement: PENDING MANUAL REPO CONFIGURATION.
