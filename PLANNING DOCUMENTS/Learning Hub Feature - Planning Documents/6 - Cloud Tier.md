## Cloud Tier (Goal + outcomes)

**Goal:** techs stop treating “the cloud” as mysterious. They can explain the basic plumbing (regions, boundaries, identity), use service health intelligently, and troubleshoot Microsoft 365/SaaS failures by isolating _auth vs DNS vs device compliance vs outage_.

**Outcomes (by the end):**

- Explain cloud as **remote compute + storage + services** with clear boundaries.
    
- Understand **regions**, latency, and why “where it lives” matters.
    
- Understand **shared responsibility** (what Microsoft/vendor owns vs what the customer/MSP owns).
    
- Understand M365 at a high level: **tenant, licensing, identity, conditional access, service health**.
    
- Use a consistent troubleshooting map for SaaS: **Auth → Policy/CA → Device compliance → DNS → Client → Outage**.
    

---

# Module 16: Cloud Fundamentals for Techs

## 16.1 “Someone else’s computer” (but with contracts and layers)

Cloud is still computers, networks, and storage—just:

- You access it over the internet
    
- It’s operated by a provider
    
- You consume it as services (not just VMs)
    

**Teach the “layers” view:**

- **IaaS**: you manage OS/apps; provider manages hardware
    
- **PaaS**: you manage app/data; provider manages OS/runtime
    
- **SaaS**: you manage config/users/data; provider runs the application
    

**MSP translation:** the more “SaaS” it is, the more your fixes are **configuration/identity/policy**, not “reinstall the server.”

---

## 16.2 Regions and latency (why geography shows up as symptoms)

- Cloud resources live in **regions** (and sometimes multiple zones)
    
- Users connect over WAN/internet, so **latency/jitter** matter more than in LAN apps
    

**Failure fingerprints:**

- “It’s slow only for remote users” (WAN path)
    
- “Works in Chicago but not overseas” (routing/region edges)
    
- Time-of-day performance swings (ISP congestion, peering)
    

**First checks:**

- Compare different networks (hotspot vs office vs home)
    
- Check vendor status and known routing issues
    
- Identify whether the issue is user-specific or region-wide
    

---

## 16.3 Identity becomes the control plane

In cloud, identity is often the “master key”:

- Who you are
    
- What device you’re on
    
- What risk/policy applies
    

**MSP translation:** if SaaS access breaks, start with **identity/policy** before blaming the app.

---

## 16.4 Service boundaries (where problems hide)

Teach “boundaries” as troubleshooting fences:

- **Tenant boundary**: your org’s configuration
    
- **Provider boundary**: vendor infrastructure
    
- **Client boundary**: endpoint/app/browser/network
    

**Common MSP insight:** many cloud issues are “works in browser, fails in desktop app” → different client boundary.

---

## 16.5 Shared Responsibility Model (the must-have mental model)

Teach with a simple grid:

Provider typically owns:

- Physical security, datacenters
    
- Hardware/network backbone
    
- Service availability (uptime)
    

Customer/MSP typically owns:

- User access, MFA, roles
    
- Configuration (policies, sharing, retention)
    
- Data governance (who can share what)
    
- Endpoint security and identity hygiene
    

**MSP translation:** “Microsoft got hacked” is rarely the actionable ticket; your action is usually **limit blast radius** (MFA, CA, access reviews, backups, logging).

---

**Module 16 mini-checkpoint:**

- SaaS issue: what do you control most—hardware or config/identity? (config/identity)
    
- What’s a region and why might it matter? (latency/service locality)
    
- Shared responsibility: who owns user MFA configuration? (customer)
    

---

# Module 17: Microsoft 365 / SaaS Architecture (high-level)

## 17.1 Tenant: the “container” for an organization

- A **tenant** is your organization’s M365 boundary: identities, licenses, policies, data, settings.
    
- Everything in M365 ties back to the tenant.
    

**MSP translation:** when troubleshooting, always ask: “Is this happening to one user, a group, or the whole tenant?”

---

## 17.2 Licensing: the silent gatekeeper

Licensing determines what services/features a user can access.

**Failure fingerprints:**

- User suddenly can’t access an app after role/license change
    
- “It works for everyone but the new hire”
    
- Feature missing in one account but present in others
    

**First checks:**

- Confirm the user has the right license assigned
    
- Confirm service plans within the license are enabled
    
- Confirm the account is not blocked/disabled
    

---

## 17.3 Service health: don’t guess—check

Teach service health as a _first-class diagnostic_:

- If there’s an incident/advisory, it can save hours of thrash
    
- Distinguish:
    
    - **Outage** (service down)
        
    - **Degradation** (slow/partial)
        
    - **Advisory** (known issue, workaround)
        

**MSP translation:** check service health early, but don’t stop there—many issues are still tenant/client-specific.

---

## 17.4 Identity tie-in (Entra ID as the hub)

M365 authentication flows through Entra ID (Azure AD/Entra ID).

Key pieces for techs:

- User sign-in
    
- MFA methods
    
- Conditional Access (policy engine)
    
- Device identity/compliance (when Intune/MDM is involved)
    

**Failure fingerprints:**

- Browser sign-in works, Outlook/Teams app fails (token/cached creds)
    
- MFA prompts loop or never arrives
    
- “Your organization requires you to…” messages (policy)
    

---

## 17.5 Conditional Access (CA) basics (teach as “traffic lights”)

CA is “if conditions then controls”:

- Conditions: user, group, app, location, device platform, risk, etc.
    
- Controls: require MFA, require compliant device, block, require approved client app
    

**Typical MSP-caused pain points:**

- New device fails because it’s not compliant
    
- Remote user blocked due to location/risk policy
    
- Legacy auth blocked (older mail clients)
    

---

## 17.6 Typical M365/SaaS failure points (your troubleshooting map)

Teach this as the default order of operations:

1. **Service Outage / Health**
    

- Affects many users; often consistent across devices/networks
    

2. **Authentication**
    

- Wrong password, account lock, MFA method issues, token problems
    

3. **Policy / Conditional Access**
    

- Blocked by CA, requires compliant device, requires approved app
    

4. **Device Compliance / MDM**
    

- Device not enrolled, not compliant, stale check-in, certificate issues
    

5. **DNS / Network Path**
    

- Name resolution, TLS inspection, proxy issues, captive portals
    

6. **Client/App**
    

- Cached credentials/tokens, corrupted profile, outdated app, add-ins
    

7. **Configuration / Permissions**
    

- Mailbox permissions, Teams policy assignment, SharePoint sharing settings
    

**MSP translation:** “M365 is broken” becomes “which layer is breaking: health, auth, policy, device, DNS, client, config?”

---

## 17.7 The “browser vs desktop app” diagnostic (golden shortcut)

- **Works in browser, not in desktop app** → token cache/client profile/legacy auth/policy for desktop client
    
- **Fails everywhere** → auth/policy/service health more likely
    
- **Fails only on corp network** → proxy/TLS inspection/DNS filtering likely
    

---

**Module 17 mini-checkpoint:**

- New user can’t access Teams: first 2 checks? (license + sign-in/auth)
    
- User gets “device must be compliant” message: where do you look? (CA + MDM compliance)
    
- Works on hotspot but not office Wi-Fi: likely category? (DNS/proxy/TLS inspection/network path)
    

---

# Perception of Choice: Cloud entry paths

### Option A: **Cloud Concepts First**

Cloud layers → regions → boundaries → shared responsibility → then M365

### Option B: **M365 Troubleshooting First**

M365 failure map → service health → auth/policy/device → then backfill cloud fundamentals

### Option C: **Identity-First Cloud**

Identity as control plane → CA/compliance → then tenant/licensing/service health

Same curriculum, different narrative “start point.”

---

# Practical add-ons (MSP-ready)

- **SaaS Troubleshooting Decision Tree:** Health → Auth → CA → Compliance → DNS/Proxy → Client → Config
    
- **M365 “first checks” card:** license, account status, service health, CA result, device compliance, client version
    
- **Shared responsibility cheat sheet:** what Microsoft owns vs what you own (security + data + access)
    
- **“Browser vs Desktop” quick diagnostic** script for techs