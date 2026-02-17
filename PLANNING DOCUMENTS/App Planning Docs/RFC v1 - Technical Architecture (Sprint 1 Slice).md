# RFC v1: Technical Architecture (Sprint 1 Slice)

## Status
- Proposed

## Owner
- Tech Lead

## Last Updated
- 2026-02-16

## Context
Current planning defines strong product direction and UI behavior, but does not yet specify technical boundaries for implementation. Sprint 1 needs a narrow architecture that supports one end-to-end loop:
lesson -> lab -> evidence/notes -> ticket-note export.

## Decision Summary
Build a single web app with a modular backend API and a content-driven domain model.
Implement only capabilities required for the Sprint 1 thin slice.

## Architecture Overview
1. Frontend
- React app with route-based screens:
  - `/home` (stub for this sprint)
  - `/learning/module/:moduleId`
  - `/learning/lab/:labId`
- Shared `AppShell` hosts nav, command bar placeholder, right drawer.
- UI state layers:
  - Shell state (drawer open/tab, theme, on-call flag)
  - Domain query state (module, lab scenario, attempt state)
  - Local editing state (notes input, unsaved evidence text)

2. Backend API
- JSON REST API for Sprint 1.
- API responsibilities:
  - Serve module and lesson content
  - Start/update/complete lab attempts
  - Persist notes/evidence
  - Generate ticket-note export payload

3. Data Storage
- Relational database for structured entities and attempt history.
- JSON fields allowed for flexible scenario payloads and simulated outputs.

## Auth and RBAC
Sprint 1 supports simple authenticated users with minimal role controls.

Roles:
- `learner`: can read module/lab content, create attempts, add notes/evidence, export own bundle
- `author` (deferred functional use): can create/edit content (not exposed in Sprint 1 UI)
- `admin` (deferred functional use): full access (not exposed in Sprint 1 UI)

Access rules enforced server-side on all mutation endpoints.

## Domain Model (v1)
1. `User`
- `id`, `email`, `display_name`, `role`, `created_at`

2. `LearningPath` (deferred use)
- `id`, `slug`, `title`, `status`, `version`

3. `Module`
- `id`, `slug`, `title`, `tier`, `status`, `version`, `published_at`

4. `LessonSection`
- `id`, `module_id`, `order_index`, `heading`, `body_markdown`, `section_type`

5. `LabScenario`
- `id`, `slug`, `title`, `status`, `version`, `published_at`, `case_file_json`, `branching_json`, `tool_outputs_json`

6. `LabAttempt`
- `id`, `user_id`, `lab_scenario_id`, `state`, `started_at`, `completed_at`, `score_json`, `diagnosis_text`, `fix_text`

7. `EvidenceItem`
- `id`, `attempt_id`, `captured_at`, `source_type`, `content_text`, `metadata_json`

8. `Note`
- `id`, `attempt_id`, `created_at`, `updated_at`, `content_text`

9. `ModuleProgress`
- `id`, `user_id`, `module_id`, `status`, `completed_at`

Versioning fields:
- Content entities (`Module`, `LabScenario`) include `status`, `version`, `published_at`.

## API Contract (v1)
1. `GET /api/modules/:moduleId`
- Returns module metadata + ordered `LessonSection[]`.

2. `POST /api/modules/:moduleId/progress/complete`
- Marks module complete for current user.

3. `GET /api/labs/:labId`
- Returns lab case file + branch graph + available simulated outputs.

4. `POST /api/labs/:labId/attempts`
- Creates a new attempt for current user.

5. `PATCH /api/lab-attempts/:attemptId`
- Updates diagnosis/fix/state.

6. `POST /api/lab-attempts/:attemptId/evidence`
- Appends evidence item with timestamp.

7. `PUT /api/lab-attempts/:attemptId/note`
- Upserts current working note.

8. `GET /api/lab-attempts/:attemptId/export?format=ticket-note`
- Returns formatted escalation bundle text + structured metadata.

Error model:
- `400` validation failures
- `401` unauthenticated
- `403` unauthorized
- `404` missing resource
- `409` invalid state transition
- `500` unexpected error with trace id

## State Transitions
`LabAttempt.state`:
- `in_progress` -> `submitted` -> `completed`
- Allowed rollback: `submitted` -> `in_progress` only by same user before completion.

## Content Strategy (Sprint 1)
- Seed one module from Networking/Troubleshooting docs.
- Seed one lab scenario: "User can’t reach payroll site".
- Keep scenario deterministic with one branching decision and fixed tool-output payloads.

## Non-Functional Constraints
- Accessibility: keyboard navigation for shell/drawer, reduced-motion mode support.
- Reliability: autosave note/evidence mutations (best effort + retry on transient failure).
- Performance target: first interactive render under 2s in local dev for seeded content.

## Delivery Governance
Default branch protection should require accessibility CI before merge.

Required status check:
1. `Accessibility Check / Axe + Lighthouse`

This enforces the Sprint 1 quality gate that accessibility regressions cannot merge unnoticed.

## Observability (Minimal)
- Server logs include `request_id`, `user_id`, endpoint, status, latency.
- Client logs recoverable export failures and save conflicts.

## Security Considerations
- Sanitize user-entered notes/evidence before render.
- Enforce ownership checks on attempt/note/evidence/export endpoints.
- Avoid executing arbitrary commands; all tool outputs are simulated static payloads in Sprint 1.

## Deferred to Sprint 2+
- Runbook execution domain
- Docs authoring/publishing workflow
- Full search index and command execution engine
- Team analytics and manager dashboards
- External integrations (PSA/RMM/M365 health)

## Implementation Plan Mapping
- T2: Approve this RFC.
- T3: Implement schema/entities.
- T4: Implement API contracts above.
- T5-T8: Build frontend flows against these endpoints.

## Open Questions
1. Should note/evidence autosave be interval-based, event-based, or hybrid?
2. Do we need optimistic locking on notes in Sprint 1?
3. Should export include both plain text and markdown in Sprint 1, or text only?
