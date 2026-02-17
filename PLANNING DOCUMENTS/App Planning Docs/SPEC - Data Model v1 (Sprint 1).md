# SPEC: Data Model v1 (Sprint 1)

## Purpose
Define implementable database structures for the Sprint 1 thin slice.

## Conventions
- Primary keys: `uuid`
- Timestamps: `timestamptz` in UTC
- Enum-like fields stored as constrained text
- Content versioning uses `status`, `version`, `published_at`

## Tables

## 1) users
- `id uuid pk`
- `email text unique not null`
- `display_name text not null`
- `role text not null` (`learner|author|admin`)
- `created_at timestamptz not null default now()`

Indexes:
- unique(`email`)
- index(`role`)

## 2) modules
- `id uuid pk`
- `slug text unique not null`
- `title text not null`
- `tier text not null` (`networking|troubleshooting|other`)
- `status text not null` (`draft|published|archived`)
- `version int not null default 1`
- `published_at timestamptz null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Indexes:
- unique(`slug`)
- index(`tier`, `status`)

## 3) lesson_sections
- `id uuid pk`
- `module_id uuid not null fk -> modules(id)`
- `order_index int not null`
- `heading text not null`
- `body_markdown text not null`
- `section_type text not null` (`explanation|checkpoint|callout`)
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Constraints:
- unique(`module_id`, `order_index`)

Indexes:
- index(`module_id`, `order_index`)

## 4) lab_scenarios
- `id uuid pk`
- `slug text unique not null`
- `title text not null`
- `status text not null` (`draft|published|archived`)
- `version int not null default 1`
- `published_at timestamptz null`
- `module_id uuid null fk -> modules(id)` (optional linkage)
- `case_file_json jsonb not null`
- `branching_json jsonb not null`
- `tool_outputs_json jsonb not null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Indexes:
- unique(`slug`)
- index(`status`)
- index(`module_id`)

## 5) lab_attempts
- `id uuid pk`
- `user_id uuid not null fk -> users(id)`
- `lab_scenario_id uuid not null fk -> lab_scenarios(id)`
- `state text not null` (`in_progress|submitted|completed`)
- `diagnosis_text text null`
- `fix_text text null`
- `score_json jsonb null`
- `started_at timestamptz not null default now()`
- `submitted_at timestamptz null`
- `completed_at timestamptz null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Indexes:
- index(`user_id`, `created_at desc`)
- index(`lab_scenario_id`)
- index(`state`)

## 6) evidence_items
- `id uuid pk`
- `attempt_id uuid not null fk -> lab_attempts(id) on delete cascade`
- `captured_at timestamptz not null default now()`
- `source_type text not null` (`tool_output|manual_note|screenshot_ref`)
- `content_text text not null`
- `metadata_json jsonb not null default '{}'::jsonb`

Indexes:
- index(`attempt_id`, `captured_at`)

## 7) notes
- `id uuid pk`
- `attempt_id uuid not null unique fk -> lab_attempts(id) on delete cascade`
- `content_text text not null default ''`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Indexes:
- unique(`attempt_id`)

## 8) module_progress
- `id uuid pk`
- `user_id uuid not null fk -> users(id)`
- `module_id uuid not null fk -> modules(id)`
- `status text not null` (`not_started|in_progress|completed`)
- `completed_at timestamptz null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Constraints:
- unique(`user_id`, `module_id`)

Indexes:
- index(`user_id`, `status`)

## Integrity Rules
1. Only the attempt owner can mutate `lab_attempts`, `evidence_items`, `notes`.
2. `completed` attempt is immutable except read/export.
3. `submitted_at` set when state first enters `submitted`.
4. `completed_at` required when state is `completed`.

## Suggested Seed Data (Sprint 1)
1. One published module: networking troubleshooting basics.
2. One published lab scenario: payroll site unreachable.
3. One learner test user.

## Migration Strategy
1. Create tables without destructive changes.
2. Add enum/check constraints once API behavior is stable.
3. Seed module + lesson sections + scenario in a repeatable seed script.
