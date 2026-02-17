# Atomic Console UI Spec (50s–60s Sci‑Fi Inspired)

This spec covers:

- Product sitemap
    
- Global shell layout + navigation model
    
- Screen-by-screen wireframe specification
    
- Component inventory
    
- Design tokens (CSS variables) + theme presets
    
- Accessibility + motion rules
    

---

## 1) Sitemap (IA)

### Top-level areas

- **/home** — Control Deck dashboard
    
- **/learning** — Learning hub
    
    - **/learning/paths** — Path selector (OSI-first / Packet-first etc.)
        
    - **/learning/course/:courseId** — Course overview
        
    - **/learning/module/:moduleId** — Lesson reader
        
    - **/learning/lab/:labId** — Lab runner (scenario simulator)
        
    - **/learning/progress** — Personal progress + weak spots
        
    - **/learning/badges** — Badges/skills
        
- **/runbooks** — Runbook library
    
    - **/runbooks/:runbookId** — Runbook viewer
        
    - **/runbooks/:runbookId/run** — Run mode (step execution)
        
    - **/runbooks/new** — Runbook builder
        
    - **/runbooks/:runbookId/edit** — Editor
        
    - **/runbooks/runs** — Run history
        
    - **/runbooks/runs/:runId** — Run details + evidence
        
- **/tools** — Field tools instrument rack
    
    - **/tools/:toolSlug** — Tool detail (input/output)
        
    - **/tools/favorites** — Favorites + history
        
- **/docs** — Documentation (KB)
    
    - **/docs/:docId** — Doc reader
        
    - **/docs/:docId/edit** — Doc editor
        
    - **/docs/new** — New doc (template picker)
        
    - **/docs/tags/:tag** — Tag view
        
- **/search** — Global search results (cross-area)
    
- **/admin** (role gated)
    
    - **/admin/users** — Users & teams
        
    - **/admin/roles** — RBAC
        
    - **/admin/content** — Publishing workflow, approvals
        
    - **/admin/integrations** — PSA/RMM, SSO, webhooks
        
    - **/admin/audit** — Audit log
        

### Cross-cutting overlays

- **Quick Actions Palette** (command bar): accessible everywhere
    
- **Right Instruments Drawer**: CHEATS / TOOLS / NOTES / HISTORY
    
- **On‑Call Mode**: simplified layout + bigger controls
    

---

## 2) Global Shell Layout (“The Bridge”)

### Layout grid

- **Left:** Panel Bay (primary nav)
    
- **Top:** Command Bar (global search + actions)
    
- **Center:** Workspace (area content)
    
- **Right:** Instruments Drawer (contextual)
    
- **Bottom (optional):** Status Strip (tiny log ticker)
    

### 2.1 Left Panel Bay (Primary Nav)

**Always visible** (collapsible):

- LEARNING
    
- RUNBOOKS
    
- FIELD TOOLS
    
- DOCS
    
- SEARCH
    
- ADMIN (if allowed)
    

**Below:** Pinned shortcuts (user-configurable)

- Continue learning
    
- Favorite tools
    
- Last runbook
    
- Recent docs
    

**Retro UI behavior:**

- Active item has a “selector lamp” (StatusLamp) + subtle glow
    
- Collapsed mode shows icons + tooltip labels
    

### 2.2 Top Command Bar

**Center:** Console prompt input (search + quick commands)

- Placeholder examples rotate:
    
    - `> search “TLS inspection”`
        
    - `> /run “VPN triage”`
        
    - `> /open “OSI map”`
        

**Left:** Breadcrumb + page label (e.g., `RUNBOOKS / VPN Triage`)

**Right:**

- Station Select (Org switch)
    
- User menu
    
- Global status (sync / outages / offline)
    

### 2.3 Right Instruments Drawer

Tabbed drawer (dockable):

- **CHEATS** (static refs)
    
- **TOOLS** (contextual suggested tools)
    
- **NOTES** (scratchpad + copy/export)
    
- **HISTORY** (recent actions)
    

Drawer rules:

- Default tab changes per area:
    
    - Learning: CHEATS + NOTES
        
    - Runbooks: TOOLS + NOTES
        
    - Tools: NOTES + HISTORY
        
    - Docs: CHEATS (reader) / NOTES (editor)
        

### 2.4 On‑Call Mode

Toggle in Command Bar.  
Effects:

- Larger tap targets
    
- Reduced motion
    
- Hides non-essential chrome
    
- Auto-opens NOTES and “Copy escalation bundle” controls
    

---

## 3) Component Inventory (Atomic Console Kit)

### Core surfaces

- **BezelCard** — inset panel with label strip
    
- **ConsolePanel** — large workspace frame
    
- **CRTLogPane** — monospace output surface (optional scanline)
    
- **TapeLabel** — small caps label with divider ticks
    

### Status & controls

- **StatusLamp** — Green/Amber/Red + tooltip + text label
    
- **ToggleSwitch** — accessible switch styled as retro toggle
    
- **DialSelect** — segmented “mode selector”
    
- **ConsoleButton** — raised button + pressed animation
    
- **ChipTag** — label-tape tag
    

### Content blocks

- **StepBlock** — runbook step container
    
    - variants: Instruction, Checklist, Decision, Command, Evidence, ToolEmbed
        
- **Callout** — warning/info/success blocks (with lamp)
    
- **CardList** — list of items with quick actions
    

### Productivity

- **QuickCopy** — copy buttons with formats (plain, markdown, ticket-note)
    
- **EvidenceCapture** — paste output + attach screenshot + timestamp
    
- **LinkBack** — “Referenced by / Used in” panels
    

---

## 4) Wireframe Specs (Screen-by-screen)

> Notation: **[Region]** describes layout zones. “Console UI” describes retro styling.

### 4.1 /home — Control Deck

**Goal:** show “what to do next” + quick access.

**[Header]**

- Title: CONTROL DECK
    
- Subtext: “Station status” (org name)
    

**[Grid: 2–3 columns]**

1. **Continue Mission (BezelCard)**
    
    - Continue button
        
    - Progress ring (radar style)
        
    - Next up: module/lab name
        
2. **Runbook Hotkeys (BezelCard)**
    
    - Pinned runbooks list (max 6)
        
    - Status lamps for last outcomes
        
    - Quick `/run` button
        
3. **Field Tools Rack (BezelCard)**
    
    - Favorites row + recently used
        
4. **Doc Bay (BezelCard)**
    
    - Recent docs, drafts awaiting publish
        
5. **Signals/Alerts (BezelCard)** (optional)
    
    - M365 service health badge
        
    - Backup restore drill reminders
        

**[Bottom Status Strip]**

- 5-item ticker: `Opened RUNBOOK: VPN Triage` / `Copied notes bundle` etc.
    

---

### 4.2 /learning — Learning Hub

**Goal:** choose a path, see progress, jump into labs.

**[Left Subnav]**

- Paths
    
- Courses
    
- Labs
    
- Progress
    
- Badges
    

**[Center]**

- Hero: “Choose your mission profile”
    
- Two large path cards:
    
    - OSI-FIRST
        
    - PACKET-JOURNEY-FIRST
        
- “Recommended next” rail
    
- “Boss fights” rail
    

**[Right Drawer default]**

- CHEATS: OSI map, ports
    
- NOTES: quick scratchpad
    

---

### 4.3 /learning/module/:id — Lesson Reader

**[Center]**

- Lesson title + section list
    
- Content (comfortable reading mode)
    
- Inline blocks:
    
    - Quick checks (mini-quiz)
        
    - Tool embeds (calculators)
        
    - “Explain to a user” helper
        

**[Footer]**

- Next/Prev
    
- “Mark complete”
    

**Console UI:** keep chrome retro; content area uses higher-contrast “reading panel”.

---

### 4.4 /learning/lab/:id — Lab Runner (Scenario Simulator)

**Goal:** practice isolation + tool usage.

**[Left Rail: Case File]**

- Ticket summary
    
- User quotes
    
- Constraints / environment
    
- “Known good” hint toggle (optional)
    

**[Center: Workbench]**

- Step 1: Choose first action
    
- Branching decision UI
    
- Evidence timeline builder (drag evidence snippets)
    

**[Right: CRTLogPane stack]**

- Tool outputs (simulated)
    
- Tabs: ipconfig / nslookup / logs / firewall
    

**[Bottom]**

- Submit diagnosis
    
- Submit fix
    
- Generate ticket notes
    

**Scoring**

- Evidence completeness
    
- Layer isolation correctness
    
- Time/steps efficiency
    

---

### 4.5 /runbooks — Runbook Library

**[Top filters]**

- Search
    
- Tags
    
- Status (Draft/Published)
    
- Approved only
    

**[Center list]**

- Runbook cards with:
    
    - Title
        
    - Purpose line
        
    - Last updated
        
    - Lamps: Approved/Deprecated
        
    - Quick actions: View / Run
        

**[Right Drawer default]**

- TOOLS: suggested tools by tag
    
- NOTES: scratchpad
    

---

### 4.6 /runbooks/:id — Runbook Viewer

**[Header]**

- Title + status lamp
    
- Buttons: Run / Edit / History
    

**[Center]**

- Step blocks (collapsed)
    
- Dependencies panel:
    
    - Prereqs
        
    - Linked docs
        
    - Embedded tools
        

---

### 4.7 /runbooks/:id/run — Run Mode

**Goal:** make execution satisfying + produce great notes.

**[Top]**

- “EXECUTION MODE” dial (Normal / On‑Call)
    
- Timer + timestamps
    

**[Center]**

- One step at a time (big)
    
- For each step:
    
    - Checklist items
        
    - Copyable commands
        
    - Tool embed
        
    - Evidence capture field
        

**[Right Drawer default]**

- NOTES: auto-building ticket notes
    
- HISTORY: run actions
    

**[Finish screen]**

- Outcome select (Resolved / Escalated / Monitoring)
    
- Export bundle (plain/markdown)
    
- “Convert to KB draft” button
    

---

### 4.8 /tools — Instrument Rack

**[Center]**

- Tool categories as “bays”
    
    - Network
        
    - Identity
        
    - Email
        
    - Storage
        
    - Security
        
- Each tool tile:
    
    - Name + purpose
        
    - Quick launch
        

---

### 4.9 /tools/:slug — Tool Detail

**[Left: Input Console]**

- Form inputs
    
- Presets
    
- Validation
    

**[Right: Output Console]**

- Result
    
- Copy buttons:
    
    - Copy value
        
    - Copy ticket note
        
    - Copy SOP snippet
        

**[Footer]**

- Save preset
    
- Add to favorites
    

---

### 4.10 /docs — Documentation Home

**[Center]**

- Recent
    
- Templates
    
- Tag browser
    
- “Create new doc”
    

---

### 4.11 /docs/:id — Doc Reader

**[Center]**

- Title, owner, last published
    
- Content in “reading panel”
    
- LinkBack panels:
    
    - Used in Runbooks
        
    - Referenced by Learning
        

**[Right Drawer default]**

- CHEATS (reader)
    

---

### 4.12 /docs/:id/edit — Doc Editor

**[Center]**

- Rich editor with blocks:
    
    - Steps
        
    - Callouts
        
    - Tool embeds
        
    - Code blocks
        

**[Right Drawer default]**

- NOTES (draft notes)
    
- HISTORY (version timeline)
    

**[Top]**

- Save draft
    
- Request review
    
- Publish (role gated)
    

---

### 4.13 /search — Global Search

**[Center]**

- Query input (mirrors command bar)
    
- Filters: type, tag, updated, status
    
- Results grouped by type
    

---

## 5) Design Tokens (CSS Variables)

### 5.1 Base tokens

```css
:root {
  /* Typography */
  --font-sans: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  --font-display: var(--font-sans); /* swap to a geometric sans later */

  /* Radii */
  --r-xs: 6px;
  --r-sm: 10px;
  --r-md: 14px;
  --r-lg: 18px;
  --r-xl: 22px;

  /* Spacing */
  --s-1: 4px;
  --s-2: 8px;
  --s-3: 12px;
  --s-4: 16px;
  --s-5: 20px;
  --s-6: 24px;
  --s-8: 32px;
  --s-10: 40px;

  /* Borders & lines */
  --line-1: 1px;
  --line-2: 2px;

  /* Shadows (subtle, “panel depth”) */
  --shadow-panel: 0 8px 24px rgba(0,0,0,0.35);
  --shadow-raise: 0 6px 16px rgba(0,0,0,0.28);
  --shadow-press: inset 0 2px 8px rgba(0,0,0,0.35);

  /* Motion */
  --ease-console: cubic-bezier(.2,.9,.2,1);
  --dur-fast: 120ms;
  --dur-med: 220ms;
  --dur-slow: 360ms;
}
```

### 5.2 Theme tokens (Phosphor Green default)

```css
:root[data-theme="phosphor"] {
  /* Chassis */
  --bg-0: #05070a;      /* app background */
  --bg-1: #0b0f14;      /* panels */
  --bg-2: #101822;      /* raised panels */

  /* Text */
  --text-0: #e9eef5;    /* reading */
  --text-1: #c6d2e2;    /* normal */
  --text-2: #8ea1b8;    /* muted */

  /* Lines */
  --line: rgba(190, 220, 255, 0.14);
  --grid: rgba(140, 220, 170, 0.06);

  /* Accents */
  --phosphor: #7CFFB2;  /* signature green */
  --amber: #FFCF6B;
  --cyan: #76D9FF;
  --red: #FF5C6C;

  /* States */
  --ok: var(--phosphor);
  --warn: var(--amber);
  --bad: var(--red);

  /* Interactive */
  --focus: rgba(118, 217, 255, 0.45);
  --hover: rgba(124, 255, 178, 0.10);
  --active: rgba(124, 255, 178, 0.16);

  /* Panel framing */
  --bezel-outer: rgba(255,255,255,0.06);
  --bezel-inner: rgba(0,0,0,0.65);
}
```

### 5.3 Theme presets

- **phosphor** (default): green instrumentation, neutral reading
    
- **amber-scope**: swap phosphor/amber emphasis for radar vibe
    
- **cool-cyan**: cleaner modern-retro
    

(Implementation: same token names; only values differ.)

### 5.4 Reading mode tokens (Docs/Long content)

```css
:root {
  --reading-bg: rgba(255,255,255,0.04);
  --reading-text: var(--text-0);
  --reading-maxw: 860px;
  --reading-lineh: 1.65;
}
```

---

## 6) Retro Effects (Optional & Accessible)

### Effects (toggleable)

- **Scanlines** (only in CRTLogPane)
    
- **Grid overlay** (only in headers/side rails)
    
- **Cursor blink** in Command Bar
    
- **Lamp glow** on active states
    

### Accessibility rules

- Provide `Reduced Motion` support (disable scanlines/flicker)
    
- Never use flicker > 3Hz
    
- Body text never uses neon green on pure black at small sizes
    
- All lamp states have text labels + icons
    

---

## 7) Implementation Notes (React)

### State & layout

- AppShell provides layout regions + drawer state
    
- Each area sets:
    
    - default drawer tab
        
    - contextual cheats/tools suggestions
        

### Navigation & quick actions

- Command bar supports:
    
    - search
        
    - `/run <runbook>`
        
    - `/open <cheat>`
        
    - `/tool <tool>`
        

### Content blocks

- Runbook steps & docs blocks share a renderer so they look consistent.
    

---

## 8) MVP Screen Checklist

-  AppShell + Panel Bay + Command Bar + Instruments Drawer
    
-  Control Deck dashboard
    
-  Learning hub + module reader + 1 lab runner
    
-  Runbook library + run mode
    
-  Tool rack + tool detail
    
-  Docs reader + editor
    
-  Global search
    
-  Theme switcher (phosphor/amber/cyan)
    
-  On-call mode