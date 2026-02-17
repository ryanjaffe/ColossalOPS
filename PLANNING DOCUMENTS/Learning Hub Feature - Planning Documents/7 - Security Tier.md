## Security Tier (Goal + outcomes)

**Goal:** techs think defensively by default. They can recognize common attacks, map controls to the right layer (endpoint/network/identity/recovery), and collect clean evidence without making things worse.

**Outcomes (by the end):**

- Recognize the “big three” MSP threats: **phishing/credential theft**, **malware/ransomware**, **business email compromise (BEC)** patterns.
    
- Map controls to the stack: **EDR (endpoint), firewall/DNS filtering (network), MFA/CA (identity), backups (recovery)**.
    
- Follow a safe first-response workflow: **contain → preserve evidence → communicate → remediate**.
    
- Know where logs live (endpoint/network/cloud) and gather the minimum useful artifacts.
    
- Write “good notes” that help escalation, compliance, and postmortems.
    

---

# Module 18: Threats and Controls (mapped to the stack)

## 18.1 The attacker’s playbook (simple kill chain MSPs see)

Teach as 5 steps (easy to remember):

1. **Initial access** (phish, stolen creds, exposed RDP/VPN, malicious download)
    
2. **Execution** (payload runs)
    
3. **Persistence** (scheduled tasks, services, startup items, OAuth app consent)
    
4. **Privilege & lateral movement** (admin creds, token theft, SMB/RDP spread)
    
5. **Impact** (encryption, exfiltration, fraud)
    

**MSP translation:** your job is to break the chain as early as possible.

---

## 18.2 Threats: what they look like in real tickets

### A) Phishing (and why “user clicked” isn’t the key detail)

**Common signs:**

- User reports “weird login prompt,” “MFA push I didn’t request”
    
- Inbox rules created, forwarding enabled
    
- Sudden “send from my account” spam or vendor fraud attempts
    

**Key MSP actions:**

- Confirm sign-in activity and mailbox rule changes (if you have access)
    
- Reset credentials + revoke sessions/tokens (process depends on stack)
    
- Check for OAuth/app consent abuse (common modern persistence)
    

---

### B) Credential theft / BEC (business email compromise)

**Signs:**

- New MFA method added
    
- Suspicious sign-ins from new locations/clients
    
- Payment redirection emails, “urgent invoice” threads
    

**MSP mindset:** treat this as identity compromise until proven otherwise.

---

### C) Malware & ransomware (the MSP nightmare)

**Signs:**

- EDR alerts, unusual CPU/disk spikes, mass file renames
    
- Antivirus disabled, services stopped
    
- Backup jobs failing mysteriously or being deleted
    

**Golden rule:** prioritize **containment** over “trying fixes.”

---

## 18.3 Controls mapped to the stack (teach as “layered seatbelts”)

### Endpoint controls (device layer)

- **EDR/AV**: detect/contain execution, quarantine, isolate host
    
- Patch management, application control, least privilege
    
- Disk encryption (data protection when lost/stolen)
    

**Failure pattern:** “EDR blocked something” tickets vs “EDR missed it” incidents.

---

### Network controls (transport layer)

- Firewall rules, segmentation, VPN controls
    
- DNS filtering / web filtering
    
- IDS/IPS (when present)
    

**Failure pattern:** suspicious outbound connections, C2 traffic indicators, unusual port usage.

---

### Identity controls (auth layer)

- MFA, Conditional Access, strong password policy
    
- Privileged access management (PIM/JIT), role separation
    
- Disable legacy auth, block risky sign-ins
    

**Failure pattern:** repeated MFA prompts, sign-ins from impossible travel, token abuse.

---

### Recovery controls (impact layer)

- Backups (3-2-1 concept), immutable backups, test restores
    
- DR runbooks, RPO/RTO understanding
    

**MSP translation:** backups don’t prevent attacks—they reduce impact _if they’re safe and tested_.

---

## 18.4 “First response” playbooks (what techs do in the first 15 minutes)

### A) Suspected phishing/credential compromise

1. **Confirm the user’s report** (what happened, when, what device)
    
2. **Contain identity**: reset password, revoke sessions, remove malicious MFA methods (per org process)
    
3. **Check mailbox changes**: forwarding, inbox rules, delegated access
    
4. **Assess scope**: any other accounts hit? any finance/vendor threads targeted?
    
5. **Document**: times, indicators, actions taken
    

### B) Suspected ransomware/malware on an endpoint

1. **Contain**: isolate device from network (EDR isolate if available; otherwise disconnect)
    
2. **Preserve**: don’t wipe/reimage immediately; don’t run “cleanup tools” that destroy evidence
    
3. **Escalate**: notify security lead/IR process
    
4. **Scope**: check other endpoints/servers for similar alerts
    
5. **Protect backups**: verify they are not being tampered with (process dependent)
    

### C) Suspicious network activity

1. Contain host/account involved
    
2. Capture minimal indicators (destinations, timestamps, device identity)
    
3. Escalate; don’t “test” by repeatedly connecting
    

---

## 18.5 Human-friendly security habits for techs (embedded)

- Don’t disable security tools “to see if it fixes it” without approval
    
- Use least privilege admin workflows (separate admin accounts)
    
- Prefer documented runbooks over improvisation
    
- Communicate clearly and calmly to users (reduce panic actions)
    

---

**Module 18 mini-checkpoint:**

- Which control stops credential theft impact fastest? (MFA/CA + session revocation)
    
- Ransomware suspicion: what’s first—remove malware or isolate? (isolate/contain)
    
- Backups: what makes them “real” backups? (tested restores + protected from tampering)
    

---

# Module 19: Logging and Evidence

## 19.1 The “where logs live” map (endpoint / network / cloud)

Teach as three evidence buckets:

### Endpoint logs (device)

- OS event logs (system/app/security)
    
- EDR console telemetry (detections, process trees, isolation events)
    
- Application logs (browser, VPN client, Office/Outlook logs depending)
    

**What they answer:** what executed, when, and under which user context.

---

### Network logs (path)

- Firewall logs (allowed/blocked connections)
    
- DNS logs (queries, blocks)
    
- VPN logs (connect/disconnect, assigned IP, routes)
    
- Proxy logs (URL access, TLS inspection events)
    

**What they answer:** where the device talked to and what got blocked.

---

### Cloud logs (identity and SaaS)

- Sign-in logs (success/failure, location, device, risk)
    
- Audit logs (config changes, mailbox rules, admin actions)
    
- Email trace/message logs (deliverability, forwarding)
    

**What they answer:** was the account used, from where, and what changed.

---

## 19.2 Timeline mindset (the #1 skill that makes IR effective)

Teach a strict habit:

- Always capture **timestamps** (with timezone)
    
- Build a simple sequence:
    
    - “At 10:12 user clicked link”
        
    - “10:13 MFA prompt”
        
    - “10:15 suspicious sign-in”
        
    - “10:18 forwarding rule created”
        
    - “10:20 device isolated”
        

**MSP translation:** timelines beat opinions. They reduce thrash and improve escalations.

---

## 19.3 Don’t destroy evidence (common MSP mistakes)

- Reimaging immediately removes artifacts needed to know scope/root cause
    
- Running random “cleaners” changes the system state
    
- Deleting emails/rules without recording indicators can hinder tracing
    

**Safer approach:** contain first, then preserve key artifacts, then remediate.

---

## 19.4 “Minimum viable evidence” checklist (what to collect quickly)

For most incidents, capture:

- Affected user(s), device name, IP, location
    
- Time window of suspected activity
    
- Screenshots/error messages (phish page, MFA prompts, ransom note)
    
- EDR detection name, process tree, file hash if available
    
- Suspicious email headers / message IDs (if email-related)
    
- Sign-in log details (IP, user agent, geo, risk flags)
    
- Actions taken (password reset, session revoke, device isolated)
    

---

## 19.5 What “good notes” look like (MSP ticket quality)

Teach a simple template:

**Problem statement:** concise symptom + impact  
**Scope:** who/what affected  
**Timeline:** key timestamps  
**Findings:** evidence (logs, screenshots, indicators)  
**Actions taken:** containment + remediation steps  
**Result:** current status + next steps  
**Escalation needs:** what you need from L3/security/vendor

**MSP translation:** good notes are a force multiplier—faster escalations, fewer repeat questions, better compliance.

---

**Module 19 mini-checkpoint:**

- Why is timezone important in incident notes? (correlating logs across systems)
    
- What’s the biggest “don’t” in ransomware response? (don’t wipe before scoping/evidence)
    
- Which logs help most for “impossible travel” sign-ins? (cloud sign-in logs)
    

---

# Perception of Choice: Security entry paths

### Option A: **Threats-first**

Start with phishing/cred theft/ransomware → then controls → then logging/evidence

### Option B: **Controls-first**

Start with defense layers (endpoint/network/identity/recovery) → then map threats to them → then logging

### Option C: **Evidence-first**

Start with “how to capture clean evidence” → then use that to understand threats and controls

All converge on the same core behavior: **contain + preserve + document + escalate**.

---

# Practical add-ons (MSP-ready)

- **First 15 minutes incident cards** (phish, BEC, ransomware, suspicious sign-in)
    
- **Evidence checklist** (minimum viable artifacts)
    
- **Ticket note template** (copy/paste)
    
- **Control-to-layer cheat sheet** (EDR/firewall/MFA/backups mapped to stack)