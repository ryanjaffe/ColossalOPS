# SPEC: API Contract v2 (Sprint 2)

## Purpose
Define stable API behavior for the Sprint 2 learning loop:
API-backed content loading, lab execution, resume hydration, evidence/notes, export, and auth-aware failures.

## Version Notes
- Date: 2026-02-17
- Replaces: `SPEC - API Contract v1 (Sprint 1).md` for active frontend integration work
- Sprint 2 deltas:
  - Added `GET /api/modules` for API-backed module catalog.
  - Added strict nested shape expectations for module and lab payloads.
  - Added `GET /api/labs/{labId}/attempts/latest` resume contract.
  - Added `PATCH /api/lab-attempts/{attemptId}.metadata` expectations (`decision_id`, `active_tool`).
  - Clarified `404` semantics for latest-attempt resume (no resumable attempt yet).

## Base
- Base path: `/api`
- Content type: `application/json`
- Auth: bearer token (required for all endpoints)

## Frontend Environment Flags
- `VITE_USE_API_CONTENT`
  - `true`: frontend loads module/lab content from API endpoints.
  - `false` (default): frontend uses local generated content only.
- `VITE_API_CONTENT_ALLOW_FALLBACK`
  - Optional explicit override for local fallback behavior when API mode is enabled.
  - `true`: if API load fails, frontend may fall back to local module/lab content.
  - `false`: if API load fails, frontend fails closed (error state, no local content fallback).
- Default policy when `VITE_API_CONTENT_ALLOW_FALLBACK` is not set:
  - API mode disabled: fallback is allowed (local content mode).
  - API mode enabled in non-production builds: fallback is allowed.
  - API mode enabled in production builds: fallback is disallowed.

## API Mode Behavior Matrix

| `VITE_USE_API_CONTENT` | Build mode | Fallback override | Effective behavior |
| --- | --- | --- | --- |
| `false` | any | any | Local content only |
| `true` | dev/test | unset | API-first, local fallback allowed |
| `true` | production | unset | API-only, fail closed on content fetch errors |
| `true` | any | `true` | API-first, local fallback allowed |
| `true` | any | `false` | API-only, fail closed on content fetch errors |

## Common Error Shape
```json
{
  "error": {
    "code": "string_code",
    "message": "Human-readable summary",
    "request_id": "uuid"
  }
}
```

## Status Codes
- `200` success read/update
- `201` created
- `400` validation error
- `401` unauthenticated
- `403` unauthorized
- `404` not found
- `409` state conflict
- `500` server error

## Endpoints

## 0) List Modules
`GET /api/modules`

Response `200`:
```json
[
  {
    "id": "networking-primitives",
    "slug": "networking-primitives",
    "title": "Networking Primitives",
    "tier": "networking",
    "status": "published",
    "version": 1
  }
]
```

## 1) Get Module
`GET /api/modules/{moduleId}`

Response `200`:
```json
{
  "id": "networking-primitives",
  "slug": "networking-primitives",
  "title": "Networking Primitives",
  "tier": "networking",
  "status": "published",
  "version": 1,
  "sections": [
    {
      "id": "networking-primitives-s01-ip-subnet-gateway",
      "order_index": 1,
      "heading": "IP, Subnet, Gateway",
      "section_type": "explanation",
      "body_markdown": "..."
    }
  ]
}
```

## 2) Complete Module Progress
`POST /api/modules/{moduleId}/progress/complete`

Response `200`:
```json
{
  "module_id": "uuid",
  "status": "completed",
  "completed_at": "2026-02-16T19:00:00Z"
}
```

## 3) Get Lab Scenario
`GET /api/labs/{labId}`

Response `200`:
```json
{
  "id": "payroll-site-unreachable",
  "slug": "payroll-site-unreachable",
  "title": "User can't reach payroll site",
  "module_id": "networking-primitives",
  "case_file": {
    "tier": "Troubleshooting",
    "severity": "High",
    "requester": "Finance - Jenna T.",
    "ticket": "INC-4821",
    "user_quote": "Payroll portal times out from my desk.",
    "constraints": [
      "Do not reboot finance workstation during payroll window."
    ],
    "known_good": "Another user can access from VLAN-20.",
    "verification": "Confirm payroll loads by hostname from workstation."
  },
  "branching": {
    "prompt": "What is your first move?",
    "options": [
      {
        "id": "dns-first",
        "label": "Check DNS resolution first",
        "rationale": "Name-based failures usually start with resolver path checks.",
        "outcome": "Internal resolver returns NXDOMAIN while public resolver succeeds.",
        "recommended_tool": "nslookup"
      }
    ]
  },
  "tool_outputs": {
    "ipconfig": [
      "IPv4 Address: 10.20.14.56"
    ],
    "nslookup": [
      "*** payroll.company.local: Non-existent domain"
    ],
    "logs": [
      "DNS forwarder timeout"
    ]
  }
}
```

## 3a) Get Latest Lab Attempt (Resume)
`GET /api/labs/{labId}/attempts/latest`

Response `200`:
```json
{
  "attempt_id": "attempt-4821-a",
  "lab_id": "payroll-site-unreachable",
  "state": "in_progress",
  "diagnosis_text": "Internal DNS resolver path issue.",
  "fix_text": "Corrected forwarder and flushed cache.",
  "metadata": {
    "decision_id": "dns-first",
    "active_tool": "nslookup"
  },
  "evidence": [
    {
      "id": "ev-1",
      "captured_at": "2026-02-17T16:10:00Z",
      "content_text": "nslookup internal resolver returned NXDOMAIN",
      "metadata": {
        "decision_id": "dns-first",
        "tool": "nslookup"
      }
    }
  ],
  "latest_export": {
    "text": "Issue summary:\\n..."
  },
  "updated_at": "2026-02-17T16:12:00Z"
}
```

Response `404`:
- no resumable attempt exists yet for this user+lab pair.

## 4) Create Lab Attempt
`POST /api/labs/{labId}/attempts`

Request:
```json
{
  "mode": "standard"
}
```

Response `201`:
```json
{
  "attempt_id": "uuid",
  "lab_id": "uuid",
  "state": "in_progress",
  "started_at": "2026-02-16T19:00:00Z"
}
```

## 5) Update Lab Attempt
`PATCH /api/lab-attempts/{attemptId}`

Request (partial):
```json
{
  "state": "submitted",
  "diagnosis_text": "Likely DNS resolution path issue.",
  "fix_text": "Correct internal DNS forwarder and flush cache.",
  "metadata": {
    "decision_id": "dns-first",
    "active_tool": "nslookup"
  }
}
```

Response `200`:
```json
{
  "attempt_id": "uuid",
  "state": "submitted",
  "submitted_at": "2026-02-16T19:08:00Z"
}
```

Conflict example:
- Return `409` when transition invalid (for example `completed` -> `in_progress`).

## 6) Append Evidence Item
`POST /api/lab-attempts/{attemptId}/evidence`

Request:
```json
{
  "source_type": "tool_output",
  "content_text": "nslookup payroll.company.local -> NXDOMAIN",
  "metadata": {
    "tool": "nslookup",
    "step": "dns-check"
  }
}
```

Response `201`:
```json
{
  "id": "uuid",
  "attempt_id": "uuid",
  "captured_at": "2026-02-16T19:05:00Z"
}
```

## 7) Upsert Working Note
`PUT /api/lab-attempts/{attemptId}/note`

Request:
```json
{
  "content_text": "Checked local DNS config first. Name fails by hostname, works by IP."
}
```

Response `200`:
```json
{
  "attempt_id": "uuid",
  "content_text": "Checked local DNS config first...",
  "updated_at": "2026-02-16T19:06:00Z"
}
```

## 8) Export Ticket Note Bundle
`GET /api/lab-attempts/{attemptId}/export?format=ticket-note`

Response `200`:
```json
{
  "attempt_id": "uuid",
  "format": "ticket-note",
  "generated_at": "2026-02-16T19:10:00Z",
  "text": "Issue summary:\\nScope:\\nTests performed:\\nFindings:\\nFix applied:\\nVerification:\\n",
  "metadata": {
    "evidence_count": 4
  }
}
```

## Authorization Rules
1. User can read published modules/labs.
2. User can only mutate/read attempts, notes, evidence they own.
3. Admin can read all attempts (UI use deferred).

## Validation Rules
1. `GET /api/modules` must return array of objects including `id`, `slug`, `title`.
2. `GET /api/modules/{moduleId}` must include `id`, `slug`, `title`, and `sections[]`.
3. Module section object must include `id`, positive integer `order_index`, `heading`, `section_type`, `body_markdown`.
4. `GET /api/labs/{labId}` must include:
 - `id`, `slug`, `title`
 - `case_file` with `severity`, `requester`, `ticket`, `user_quote`, `constraints[]`, `known_good`, `verification`
 - `branching.prompt` and `branching.options[]` with `id`, `label`, `rationale`, `outcome`, `recommended_tool`
 - non-empty `tool_outputs` where each value is a string array
5. `GET /api/labs/{labId}/attempts/latest` must return object with `attempt_id` (or `id`) when `200`.
6. `source_type` must be one of allowed values.
7. `content_text` cannot be empty for evidence.
8. `state` transitions:
- `in_progress -> submitted -> completed`
- single rollback `submitted -> in_progress` allowed by owner before completion.

## Idempotency and Save Behavior
- `PUT /note` is idempotent.
- `POST /evidence` appends each call as distinct evidence row.

## Observability Requirements
- Include `request_id` in all responses via header and error body.
- Log endpoint, user id, status, latency, and transition conflicts.

## Deferred
- Search endpoint
- Runbook endpoints
- Docs authoring endpoints
- Integration/webhook endpoints
