Here’s a main UI plan that feels like **50s–60s “control room / atomic age” sci-fi**, while still being fast, readable, and scalable across Learning, Runbooks, Field Tools, and Docs.

## 1) Design language: “Atomic Console”

**Vibe keywords:** control panels, radar scopes, CRT terminals, instrument bezels, labeled toggles, status lights, dial readouts.

### Visual rules

- **Dark chassis + luminous ink:** charcoal/near-black panels with “phosphor” text and thin vector lines.
    
- **Bezel framing:** every major surface lives inside a subtle inset frame (like an instrument panel).
    
- **Grid + scanline accents (optional):** faint gridlines and scanline overlay _only in headers/side panels_, not on reading surfaces.
    
- **Chunky labels:** “STATION / SECTOR / CHANNEL” labels in small caps.
    
- **Status-first color:** use color primarily to communicate state.
    

### Palette (suggested tokens)

- **Base:** Charcoal / deep navy-black
    
- **Phosphor:** soft green (primary text accents), **amber** (secondary displays), **cyan** (interactive), **red** (critical), **off-white** (long-form reading)
    
- **Rule:** green/amber for “instrumentation,” off-white for content readability (docs/runbooks body).
    

### Typography

- **Headings:** geometric sans (Futura-ish) for retro signage feel.
    
- **Data + logs:** mono for outputs, IDs, commands.
    
- **Body text:** neutral sans (high legibility) for docs.
    

---

## 2) App shell layout (the “Bridge”)

A consistent frame across all areas:

### A) Left “Panel Bay” (primary nav)

Vertical, icon + label, with a “selector lamp” for current area.

- **LEARNING**
    
- **RUNBOOKS**
    
- **FIELD TOOLS**
    
- **DOCS**
    
- **SEARCH**
    
- **ADMIN** (role-gated)
    

Pinned shortcuts beneath (user-configurable):

- “My Favorite Tools”
    
- “Last Runbook”
    
- “Continue Learning”
    
- “Recent Docs”
    

### B) Top “Command Bar”

Centered “console prompt” that doubles as global search and quick actions:

- `>` search docs/runbooks/tools/labs
    
- slash commands: `/run VPN`, `/open SPF cheat`, `/new runbook`, `/triage dns`  
    Right side:
    
- Org switch (“Station Select”)
    
- User menu
    
- Status indicator (service health / offline mode / sync)
    

### C) Main workspace (content)

This is where each area renders its own sub-layout.

### D) Right “Instruments Drawer” (context panel)

Collapsible drawer with tabs:

- **CHEATS** (ports, OSI map, TLS errors)
    
- **TOOLS** (contextual tools relevant to what you’re viewing)
    
- **NOTES** (scratchpad + “copy escalation bundle”)
    
- **HISTORY** (recent actions)
    

This drawer is a huge delight lever: it makes the app feel like a cockpit.

---

## 3) Home dashboard: “Control Deck”

First screen after login: a control room overview of _your day_.

### Dashboard sections (cards as “consoles”)

1. **Continue Mission**  
    Resume last learning module / lab attempt.
    
2. **Runbook Hotkeys**  
    Pinned runbooks + “Recently executed” with outcomes.
    
3. **Field Tools Rack**  
    Favorite tools + “last used” + calculators.
    
4. **Doc Bay**  
    Recent docs + “drafts awaiting publish” (if permissions).
    
5. **Signals / Alerts** (optional)
    

- Service health notes (M365 incident, etc.)
    
- Runbook failures
    
- Backup restore drill reminders (if you add later)
    

### Retro touches that don’t hurt UX

- “Radar” style progress rings for learning streak/progress
    
- Tiny indicator lights (green/amber/red) for runbook status
    
- “Log ticker” strip showing last 5 actions (opened runbook, exported KB, etc.)
    

---

## 4) Area layouts (each feels like a station, not a different app)

### Learning: “Training Simulator”

- Left: module tree / skill map (“sectors”)
    
- Center: lesson/lab viewer
    
- Right drawer defaults to **CHEATS + NOTES**
    
- Labs look like “instrument readouts”: simulated outputs in a CRT panel, but answers and instructions remain clean and modern.
    

### Runbooks: “Procedure Console”

- Left: runbook library + tags + “approved/published” filters
    
- Center: runbook viewer with step blocks
    
- Right drawer defaults to **TOOLS + NOTES**
    
- Step blocks look like labeled panels: **CHECKLIST**, **DECISION**, **COMMAND**, **LINK**, **TOOL**
    

Run mode should have a special UI:

- Big step “Now executing”
    
- One-tap “Copy notes” for ticketing
    
- “Evidence capture” fields embedded (screenshots, outputs)
    

### Field Tools: “Instrument Rack”

- Grid of tools as “modules”
    
- Each tool has:
    
    - input panel (left)
        
    - output panel (right, copy-ready)
        
    - “export” buttons (ticket note, markdown SOP, clipboard)
        

### Docs: “Archive Terminal”

Docs should be the most readable area:

- Reader mode uses off-white body text on near-black _or_ dark text on parchment panel (toggle).
    
- Keep the retro frame in the chrome, not the content.
    
- Strong linking: “Referenced by runbooks”, “Used in learning modules”.
    

---

## 5) Core components styled for Atomic Console

A small, repeatable set creates cohesion:

- **BezelCard:** inset frame + header label + status light
    
- **StatusLamp:** green/amber/red + tooltip (“Published”, “Draft”, “Blocked”)
    
- **ToggleSwitch:** retro switch style but accessible
    
- **DialSelect:** for “mode” selectors (Normal / On-call / Training)
    
- **CRTLogPane:** monospace, with optional scanline overlay (toggle)
    
- **ChipTags:** look like label tape
    
- **BadgePatches:** “Network Hunter”, “Printer Exorcist”, etc.
    
- **ConsoleButton:** slightly raised, click “thunk” animation (no sound by default)
    

---

## 6) Motion + sound (delight, but optional)

- Micro-animations: lamp fade-in, panel slide, cursor blink in command bar.
    
- **Reduced motion** mode must disable scanlines, flicker, and blips.
    
- Optional sound pack (off by default): subtle button clicks / “bloop” confirmations.
    

---

## 7) Themes / personalization

Ship 3 theme presets (users love this):

1. **Phosphor Green** (classic terminal)
    
2. **Amber Scope** (radar/instrument feel)
    
3. **Cool Cyan** (cleaner, modern-retro)
    

Plus a “Chrome intensity” slider:

- Minimal frame (for reading)
    
- Full console (for vibes)
    

---

## 8) Accessibility guardrails (so it stays usable)

- Minimum contrast targets for body text (docs/runbooks)
    
- Never rely on color alone for state (use icons + labels)
    
- Flicker/scanlines only as optional decoration
    
- Keyboard-first command bar and navigation
    
