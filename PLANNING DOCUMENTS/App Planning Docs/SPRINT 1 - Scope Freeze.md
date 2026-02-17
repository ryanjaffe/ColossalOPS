# Sprint 1 Scope Freeze

## Purpose
Freeze Sprint 1 to a thin vertical slice that proves end-to-end value for MSP technicians:
learn one concept, practice one scenario, produce escalation-ready notes.

## Sprint Window
- Length: 2 weeks
- Goal: Ship one complete user loop, not multiple partial areas.

## In Scope (Must Ship)
1. App shell foundation
- Left navigation frame
- Top command bar placeholder
- Right instruments drawer with tabs: `CHEATS`, `TOOLS`, `NOTES`, `HISTORY`
- Theme token plumbing for `phosphor`, `amber`, `cyan`

2. Learning module reader
- One networking-focused module rendered from structured content
- Section navigation
- Completion tracking state for the module

3. One lab runner scenario
- Case file panel
- Branching decision step
- Simulated tool output tabs (minimum: `ipconfig`, `nslookup`, `logs`)
- Diagnosis/fix submission

4. Notes + evidence + export
- Timestamped note/evidence capture during lab execution
- One-click copy/export as ticket-note text

5. QA gate for the thin slice
- Happy-path end-to-end test pass
- Reduced-motion toggle behavior verified
- Reading-surface contrast verified

## Out of Scope (Explicitly Deferred)
- Runbook library/viewer/run mode
- Field tools rack and individual tool pages
- Docs reader/editor flows
- Admin area (users/roles/integrations/audit)
- Cross-area global search results page
- Multi-lab catalogs and progression systems
- Team/manager dashboards and analytics
- Alerts/signals integrations (M365, external health feeds)

## Primary User Flow (Definition of Value)
1. User opens app shell.
2. User opens one networking lesson.
3. User completes one lab scenario tied to that lesson.
4. User captures evidence and notes.
5. User exports a usable escalation/ticket note bundle.

If this flow is not reliable, Sprint 1 is not complete.

## Content Scope
- Learning source focus:
  - `4 - Networking Tier Lesson.md`
  - `8 - Troubleshooting Tier.md`
- Deliver one scenario based on:
  - "User can’t reach payroll site" (DNS vs firewall vs TLS isolation path)

## Non-Functional Requirements
- Keyboard reachable nav and drawer tabs
- No required retro effects for comprehension (scanline/flicker optional)
- Core screens usable at laptop and desktop breakpoints

## Entry Criteria
- Architecture RFC v1 approved
- Data model/API contracts agreed for module, lab attempt, evidence, note export

## Exit Criteria
1. User can complete the primary flow without dead ends.
2. Exported ticket note is readable and usable for escalation.
3. No P0/P1 bugs in the thin-slice path.
4. Deferred areas remain unimplemented or clearly non-interactive stubs.

## Risks and Mitigations
- Risk: Scope creep into runbooks/tools/docs.
  - Mitigation: Any new feature request must map to the primary flow or move to Sprint 2.
- Risk: UI polish consumes functional time.
  - Mitigation: Style tokens allowed; advanced motion/effects deferred.
- Risk: Lab complexity grows beyond sprint.
  - Mitigation: Single scenario, single branching structure, fixed simulated outputs.

## Change Control
- Scope changes require explicit decision from product + tech lead.
- New work accepted only if equal effort is removed from current sprint scope.

## Branch Protection Recommendation
Apply branch protection on the default branch before Sprint 1 merges.

Required status checks:
1. `Accessibility Check / Axe + Lighthouse` (from `.github/workflows/a11y-check.yml`)

Recommended additional rules:
1. Require pull request before merge.
2. Require at least 1 approving review.
3. Dismiss stale approvals when new commits are pushed.
4. Require branches to be up to date before merging.
5. Do not allow bypass for administrators, except emergency break-glass policy.
