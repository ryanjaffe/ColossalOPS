## OS Tier (Goal + outcomes)

**Goal:** techs understand the OS as a set of subsystems that deliver services. They can map symptoms to the right subsystem, use a baseline toolkit (Task Manager + logs + safe mode/recovery), and explain “admin” behavior without hand-waving.

**Outcomes (by the end):**

- Explain **kernel vs user space** and why crashes/hangs look different depending on where they occur.
    
- Read the OS like a “live system”: **processes, threads, services**, startup, scheduling, memory pressure.
    
- Explain **local identity**: accounts, groups, UAC, tokens (conceptually) and why elevation is inconsistent.
    
- Use a repeatable **OS troubleshooting workflow** with logs, safe mode, and recovery options.
    
- Do quick “symptoms → subsystem” triage (network stack vs storage vs auth vs service issues).
    

---

# Module 1: What an OS Does

### 1.1 OS mission statement (simple and sticky)

An operating system does four big things:

1. **Abstracts hardware** (so apps don’t talk directly to devices)
    
2. **Runs programs** (processes/threads, scheduling CPU time)
    
3. **Manages memory & storage** (RAM, paging, filesystems)
    
4. **Enforces security** (users, permissions, isolation)
    

**MSP translation:** most tickets are the OS failing to deliver one of these services reliably.

---

### 1.2 Kernel vs user space (enough to troubleshoot)

- **Kernel**: the trusted core that controls hardware access (drivers, memory, scheduling)
    
- **User space**: normal applications and most OS tools
    

**Why it matters:**

- User-space crash → one app dies; OS usually keeps going
    
- Kernel/driver issue → BSOD, hard freezes, reboots, “whole machine” instability
    

**Common MSP pattern:** flaky Wi-Fi, printing, docking, audio issues often trace to **drivers/kernel boundary**.

---

### 1.3 Processes, threads, and services (what you actually see)

- **Process**: a running program with its own memory space
    
- **Thread**: a unit of execution inside a process
    
- **Service/daemon**: background process that provides a function (print spooler, update service, AV/EDR agent)
    

**MSP translation:** “App is broken” might really mean “its required service is stopped” or “dependency is failing.”

---

### 1.4 Scheduling and “why the system feels slow”

The OS schedules CPU time across threads:

- Foreground apps feel responsive when scheduling is healthy
    
- Background tasks can starve resources (updates, indexing, security scans)
    

**Common symptoms:**

- UI lag while CPU isn’t “maxed” → often disk/memory contention or a stuck thread
    
- “Only slow at login” → startup + profile loading + group policy + update tasks
    

---

### 1.5 Device abstraction (why drivers matter without re-teaching hardware tier)

The OS presents standard interfaces:

- “Network adapter,” “audio device,” “printer,” “disk,” etc.  
    Drivers translate those standards to specific hardware.
    

**MSP translation:** if the device shows up inconsistently, disappears, or has error codes—think driver/firmware/power.

---

**Module 1 mini-checkpoint:**

- App closes unexpectedly but PC is fine: kernel or user space? (usually user space)
    
- PC hard freezes when docking: likely where? (driver/kernel boundary)
    
- What’s a service? (background provider of functionality)
    

---

# Module 2: Identity on a Machine

### 2.1 Local accounts and groups (practical view)

- **Account**: identity (local user)
    
- **Group**: a bundle of permissions (Administrators, Remote Desktop Users)
    
- Membership drives what actions are allowed.
    

**MSP translation:** fixing access is often “put user in the right group” not “reinstall stuff.”

---

### 2.2 UAC: the “two-mode admin” concept

UAC exists because “being logged in as admin” shouldn’t mean every program has full power.

Teach it as:

- You log in and get a **standard** token for day-to-day
    
- When you approve elevation, you get an **elevated** token for that action/app
    

**Why this is huge for MSPs:**

- It explains why “I’m an admin” but installs fail without elevation.
    
- It explains why some apps work only when “Run as administrator.”
    

---

### 2.3 Tokens (conceptual) and why elevation feels inconsistent

A **token** is basically “what the OS believes you’re allowed to do” for that process.

Reasons elevation “works sometimes and fails other times”:

- The process wasn’t started elevated (token mismatch)
    
- The action requires different rights than expected (filesystem vs registry vs service control)
    
- Policy blocks elevation (security baselines, MDM, AppLocker/WDAC)
    
- Credential context mismatch (local admin vs domain admin vs managed admin)
    
- The app tries to elevate a child process and it doesn’t inherit as expected
    

**MSP translation:** “Run as admin” isn’t magic—it’s “launch with a different permissions token.”

---

### 2.4 Ownership vs permission (the frequent trap)

- **Permission**: what you can do
    
- **Owner**: who can change permissions  
    Some problems need taking ownership before changing ACLs.
    

**MSP translation:** common in profile folder issues, old user data, inherited permissions gone wrong.

---

### 2.5 Local vs domain/cloud identity (just the bridge)

Keep it light here:

- Local identity is only for that machine
    
- Domain/Entra identity extends trust across resources
    
- Many “login” issues are actually “token/SSO” issues (ties to later identity tier)
    

---

**Module 2 mini-checkpoint:**

- Why does install fail until you “Run as admin”? (needs elevated token/rights)
    
- User can open folder but can’t change permissions—why? (not owner / no rights)
    
- Why might elevation be blocked even for admins? (policy / application control)
    

---

# Module 3: Troubleshooting the OS (baseline toolkit)

### 3.1 The OS triage loop (repeatable)

Teach a single loop they use on every ticket:

1. **Define symptom** (what exactly fails?)
    
2. **Scope** (one app, one user, whole machine?)
    
3. **Classify** (performance, crash, access, network, boot)
    
4. **Map to subsystem** (see next module)
    
5. **Check the basics** (task manager + logs + services + recent changes)
    
6. **Isolate** (safe mode / clean boot / new profile / different network)
    
7. **Fix, verify, document** (and note prevention)
    

---

### 3.2 Task Manager as a diagnostic dashboard (what to look at)

Not “click tabs”—teach “signals”:

- **Processes tab:** what is consuming CPU/RAM/disk _right now_
    
- **Performance tab:** sustained pressure vs spikes
    
- **Startup apps:** login slow? check bloat + agents
    
- **Users tab:** one user session pegging resources?
    
- **Services tab:** is the needed service stopped/restarting?
    

**MSP translation:** you’re not hunting a culprit; you’re identifying the constrained resource and the process causing it.

---

### 3.3 Logs: Event Viewer concept (keep it approachable)

Event logs are the OS’s “black box recorder.”

Teach:

- You don’t read every event—filter by:
    
    - **Time window** (when it broke)
        
    - **Level** (Error/Critical)
        
    - **Source** (service/driver/app)
        
- Common places:
    
    - **System** (drivers, services, hardware-ish events)
        
    - **Application** (app crashes, .NET, Office, etc.)
        
    - **Security** (logon failures, audit)
        

**Pattern recognition for MSPs:**

- Repeated service crash loop → fix dependency / reinstall component
    
- Disk warnings + errors → storage issue path (backup first)
    
- Auth failures → identity/UAC/token path
    

---

### 3.4 Services console: the “silent fix”

Teach the top concept: “services are dependencies.”

- Is it **running**?
    
- Is it **set to automatic**?
    
- Is it **crashing/restarting**?
    
- What is it **dependent on**?
    

Classic MSP examples:

- Print Spooler
    
- Windows Update service issues
    
- Time service causing auth/cert problems
    
- EDR agent conflicts
    

---

### 3.5 Safe Mode and isolation techniques (what each one proves)

Give them “isolation tools” with meanings:

- **Safe Mode:** minimal drivers/services  
    _Proves_: likely driver/startup/third-party conflict if problem disappears
    
- **Safe Mode with Networking:** adds network stack  
    _Proves_: whether network drivers/services are involved
    
- **Clean Boot:** disable non-Microsoft services/startups  
    _Proves_: third-party conflict without losing full OS
    
- **New user profile:**  
    _Proves_: profile corruption vs system-wide issue
    
- **Different network / hotspot:**  
    _Proves_: local network vs device issue
    

---

### 3.6 Recovery basics (what to do when things are bad)

Keep it MSP-practical:

- **System Restore** (when it helps: after driver/app update)
    
- **Startup Repair / Boot options** (boot loops)
    
- **Rollback updates/drivers** (yesterday it worked)
    
- **SFC/DISM** conceptually (repair OS components)
    
- **Last resort:** reset/reimage (with data protection plan)
    

---

**Module 3 mini-checkpoint:**

- Problem disappears in Safe Mode: what does that suggest? (driver/startup/3rd-party)
    
- Login slow for all users: where do you check first? (startup + services + disk pressure)
    
- Why filter logs by time? (avoid noise; focus on causal window)
    

---

# Module 4: “Symptoms → Subsystem” mapping (the MSP superpower)

Teach a simple categorization so they stop thrashing.

### 4.1 The OS subsystems map

- **Boot & startup** (UEFI/bootloader/services/startup apps)
    
- **Compute** (CPU scheduling, runaway processes)
    
- **Memory** (RAM pressure, paging, leaks)
    
- **Storage/filesystem** (disk latency, corruption, permissions)
    
- **Network stack** (adapter/DNS/proxy/VPN)
    
- **Identity & security** (tokens, UAC, credentials, policies)
    
- **Device/driver layer** (kernel boundary issues)
    
- **Update & management** (patching, policy, EDR/MDM)
    

---

### 4.2 Symptom fingerprints (quick table in words)

- **Random freezes/BSOD** → drivers/kernel, hardware, thermals
    
- **Slow boot/login** → startup apps, profile load, disk pressure, policies
    
- **One app crashes** → application log + dependencies (.NET, plugins)
    
- **Can’t install / access denied** → UAC/token/policy/permissions
    
- **Network works on hotspot not office Wi-Fi** → local network/DNS/proxy/VLAN
    
- **Printing stuck** → spooler/driver/port/network
    
- **Browser says cert error** → time sync, SSL inspection, captive portal
    

---

### 4.3 “Yesterday it worked” playbook (OS edition)

When that phrase appears, default to:

- Check **recent updates** (OS + drivers)
    
- Check **policy changes** (MDM/GPO/security agent)
    
- Check **new software/agents**
    
- Rollback or isolate (safe mode/clean boot)
    

---

**Module 4 mini-checkpoint:**

- User can browse but Outlook won’t connect: which subsystem buckets? (network + app + auth)
    
- PC reboots during Teams calls: which bucket first? (thermals/driver/audio/video stack)
    
- “Access denied” on a task scheduler action: which bucket? (identity/token/policy)
    

---

# Perception of Choice: OS entry paths

Give learners a “pick your starting quest”:

### Option A: **The OS Explorer**

Start with kernel/user space → processes/services → then identity → then troubleshooting

### Option B: **The Permission Whisperer**

Start with identity/UAC/tokens → then services/processes → then logs → then safe mode

### Option C: **The Troubleshooter**

Start with toolkit (Task Manager/logs/safe mode) → then learn what each symptom implies → then backfill kernel/identity concepts

All converge on the same competencies.

---

# Practical add-ons that make this tier feel real

- **1-page “Subsystem Mapper”**: symptom → subsystem → first 3 checks
    
- **Event Viewer filter recipe card** (time window + System/Application + common sources)
    
- **Safe Mode / Clean Boot decision tree**
    
- **UAC/token explanation script** techs can say to users (“Admin doesn’t mean everything runs as admin…”)