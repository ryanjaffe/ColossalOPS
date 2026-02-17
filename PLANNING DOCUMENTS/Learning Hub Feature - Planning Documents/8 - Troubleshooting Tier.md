## Troubleshooting Tier (Goal + outcomes)

**Goal:** techs think like MSP troubleshooters: fast triage, clean isolation, evidence-driven fixes, and strong ticket notes. They stop “trying stuff” and start running a repeatable playbook.

**Outcomes (by the end):**

- Run a consistent troubleshooting loop: **symptom → scope → isolate → test → fix → verify → document**.
    
- Choose the right tool based on **OSI layer** and interpret results.
    
- Escalate with high-quality evidence (what was tested, what failed, what changed).
    
- Complete capstone labs that mimic real MSP tickets without guessing.
    

---

# Module 20: A Repeatable Troubleshooting Framework

## 20.1 The MSP troubleshooting loop (teach as muscle memory)

Use a single 8-step framework. Keep the language consistent across every ticket:

1. **Define the symptom**
    
    - What exactly fails? Error text? Screenshot? “Slow” means what?
        
2. **Determine scope**
    
    - One user vs many? One device vs all devices? One site/app vs everything?
        
3. **Establish last-known-good**
    
    - When did it last work? What changed since then? Updates? Moves? New policies?
        
4. **Classify the failure**
    
    - Performance, connectivity, access/permissions, crash, security block, outage
        
5. **Isolate layers / components**
    
    - OSI layers for network issues; OS subsystems for endpoint issues; identity layers for sign-in
        
6. **Test a hypothesis (one change at a time)**
    
    - Predict outcome before testing. If result differs, revise hypothesis.
        
7. **Apply fix + verify**
    
    - Verify with the user’s original workflow, not your own shortcut
        
8. **Document + prevent recurrence**
    
    - What was root cause? What change prevents repeat? KB update?
        

**MSP translation:** tickets aren’t solved by effort—they’re solved by _clarity_.

---

## 20.2 Define symptom: the “tight description” habit

Teach techs to always capture:

- Exact error message/code
    
- Where it happens (app/page/action)
    
- Frequency (always/intermittent)
    
- Impact (“can’t work” vs “annoying”)
    

**Anti-patterns to remove:**

- “Internet down” (too vague)
    
- “Computer slow” (no measurement)
    
- “User can’t login” (where? to what? with what creds?)
    

---

## 20.3 Scope: fastest way to pick the right path

Teach a simple matrix:

- **User-specific** → profile, permissions, identity, device
    
- **Device-specific** → drivers, network adapter, endpoint config
    
- **Site-wide** → DNS, firewall, ISP, outage, policy change
    
- **App-specific** → service health, config, cert/TLS, ports
    

**Golden shortcut questions:**

- Does it work for anyone else?
    
- Does it work on another device for this user?
    
- Does it work on hotspot vs office network?
    
- Does it work in browser vs desktop app?
    

---

## 20.4 Isolation: “walk the dependency chain”

Give techs the dependency mindset:

- Apps depend on **identity + network + DNS + TLS + device**
    
- Don’t debug at L7 if L3 is broken.
    

**Isolation techniques (prove/disprove fast):**

- Hotspot test (network path)
    
- New browser profile/private window (cache/extensions)
    
- New Windows profile (profile corruption)
    
- Safe mode/clean boot (driver/3rd-party conflicts)
    
- Test by IP vs by name (DNS vs routing)
    

---

## 20.5 Hypothesis testing: stop random changes

Teach: “One change, one expected outcome.”

- State hypothesis: “DNS resolution is failing internally”
    
- Test: `nslookup` against internal resolver
    
- Expected: NXDOMAIN or wrong IP
    
- Next step: change resolver/test forwarder/flush cache (as appropriate)
    

**MSP translation:** if you can’t explain why you’re doing a step, don’t do it.

---

## 20.6 Reproduce, rollback, verify

- **Reproduce** to confirm you’re fixing the right thing
    
- **Rollback** when “worked yesterday” (drivers/updates/policies)
    
- **Verify** using the user’s workflow + a second validation (e.g., logs clear, performance stable)
    

---

## 20.7 Document + prevent recurrence

A ticket isn’t “done” until:

- Root cause is stated (even if “vendor outage”)
    
- Fix is recorded
    
- Prevention step is noted (KB, monitoring, policy adjustment)
    

**Module 20 mini-checkpoint:**

- What’s the fastest way to determine scope? (cross-user/device/network tests)
    
- Why is “one change at a time” critical? (avoids confusion; preserves causality)
    
- What’s “verify” mean in MSP context? (original workflow + stability)
    

---

# Module 21: Tools Mapped to OSI (teach as “right tool for the layer”)

## 21.1 The OSI tool belt (minimum viable set)

Teach a compact kit, not a hundred commands.

### L1–L2 (Physical/Data Link): “Do we have a usable local link?”

**Tools / checks:**

- Link lights, negotiated speed
    
- Wi-Fi analyzer / signal strength
    
- Switch port status (up/down, errors, VLAN)
    
- Cable tester (when available)
    

**What you’re proving:** signal and local segment viability.

---

### L3 (Network): “Can we route packets?”

**Tools:**

- `ipconfig /all` (or `ifconfig`, `ip a`)
    
- `ping` (gateway → public IP → target)
    
- `traceroute` / `tracert`
    
- Route table (`route print`, `ip route`)
    

**What you’re proving:** IP config and path.

---

### L4 (Transport): “Can we establish the right connection?”

**Tools:**

- Port tests (TCP 443/445/3389 etc.)
    
- `netstat` / connection viewer (what’s listening, what’s established)
    
- Endpoint firewall rules review (conceptually)
    
- VPN tunnel state (connectivity + routes)
    

**What you’re proving:** ports, sessions, stateful blocking.

---

### L7 (Application): “Does the service work as intended?”

**Tools:**

- `nslookup` / `dig` (DNS is L7 app riding lower layers)
    
- `curl` / browser dev tools (HTTP status, redirects)
    
- Mail headers (SPF/DKIM/DMARC results, routing)
    
- SMB tests (map by UNC, test auth prompts)
    
- RDP tests (reachability + auth failure text)
    

**What you’re proving:** app behavior and errors.

---

## 21.2 The “ladder” method (fast triage sequence)

For most “can’t reach X” tickets:

1. L1: link/Wi-Fi quality
    
2. L3: IP config + ping gateway
    
3. L3: ping public IP
    
4. L7: DNS lookup for name
    
5. L4: port test (if specific service)
    
6. L6/L7: TLS/cert or HTTP status
    

**Module 21 mini-checkpoint:**

- Ping works but website fails with cert error: which layer? (L6)
    
- DNS resolves but port test fails: which layer? (L4)
    
- 169.254 address: which layer to start? (L3 config/DHCP issue)
    

---

# Module 22: Scenario Labs (capstones)

Design these as “boss fights.” Each lab has:

- **Brief**
    
- **Known-good comparison**
    
- **Required evidence**
    
- **Pass criteria**
    
- **Ticket note expectation**
    

## Lab A: “User can’t reach payroll site” (DNS vs firewall vs TLS)

**Brief:** User gets “site can’t be reached” or cert warning for a payroll domain.

**Isolation path:**

1. Scope: does it affect others? only on corp network?
    
2. L3: can user reach public IPs?
    
3. DNS: does the name resolve? does it resolve differently on hotspot?
    
4. L4: is TCP 443 reachable?
    
5. L6: certificate details (time/date, interception proxy/root CA)
    

**Common root causes you can simulate:**

- Wrong DNS resolver / split DNS returns internal dead IP
    
- Web filter blocks category/domain
    
- TLS inspection missing root CA on that device
    
- System clock wrong causing cert validation failure
    

**Required evidence:**

- DNS results (internal vs external)
    
- Port reachability result
    
- Screenshot of cert error (if applicable)
    

---

## Lab B: “Teams calls choppy” (Wi-Fi / L1–L4)

**Brief:** Audio drops, robotic voice, video freezes—speed test looks “fine.”

**Isolation path:**

1. Scope: only on Wi-Fi? only in conference room? only at certain times?
    
2. L1: Wi-Fi signal strength, band, channel congestion
    
3. L3: continuous ping to gateway and public IP (packet loss/jitter signs)
    
4. L4/L5: VPN on/off comparison; session stability
    

**Common root causes:**

- Weak signal/roaming issues
    
- 2.4GHz congestion
    
- Bad dock/USB network adapter causing drops
    
- ISP jitter or bufferbloat-like behavior
    

**Required evidence:**

- Signal strength/congestion observation
    
- Packet loss/jitter measurements (simple)
    
- “Works on ethernet/hotspot” A/B test outcome
    

---

## Lab C: “New user can’t sign in” (identity/SSO/MFA)

**Brief:** New hire can’t sign in to M365/SSO app; MFA setup fails or loops.

**Isolation path:**

1. Scope: fails everywhere or only certain apps?
    
2. Account status + license present?
    
3. MFA methods registered correctly?
    
4. Conditional Access: blocked due to location/device/app type?
    
5. Device compliance: required but not met?
    

**Common root causes:**

- Missing license/service plan
    
- MFA registration incomplete / wrong phone
    
- CA requires compliant device but device not enrolled
    
- Time/date issues affecting token/cert
    

**Required evidence:**

- Exact error text
    
- What works (browser vs desktop)
    
- Policy/compliance indicator (“requires compliant device”)
    

---

## Lab D: “Mapped drive failing” (SMB/auth/VPN)

**Brief:** Drive letter disappears or prompts for creds repeatedly; works on-site but not remote.

**Isolation path:**

1. Scope: only off VPN? only one user?
    
2. DNS: does server name resolve correctly on/off VPN?
    
3. L4: is TCP 445 reachable through VPN?
    
4. Auth: credential prompts, cached creds, token issues
    
5. Authorization: group membership/NTFS permissions if auth succeeds but access denied
    

**Common root causes:**

- Split tunnel routes missing file server subnet
    
- DNS split misconfigured over VPN
    
- Port 445 blocked by firewall
    
- Credential manager/cached creds mismatch
    

**Required evidence:**

- Name resolution on/off VPN
    
- Port reachability outcome
    
- Credential prompt behavior (screenshot/description)
    

---

## What “passing” looks like (teach expectations)

For each lab, require the tech to produce:

- A 5–10 line ticket note with scope, tests, findings, fix
    
- A short “prevent recurrence” suggestion (KB, monitoring, DHCP/DNS standard, CA enrollment checklist)
    

---

# Perception of Choice: “Choose your boss fight”

Let learners pick 2 of 4 labs first (choice), then require the other 2 later (coverage). Pair them with identities:

- “Network Hunter” (Payroll + Teams)
    
- “Identity Wrangler” (New user)
    
- “File Share Fixer” (Mapped drive)