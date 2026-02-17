## Services Tier (Goal + outcomes)

**Goal:** techs can support the “business-critical” services MSPs live in every day. They know where failures usually occur, what to check first, and how identity + DNS sit underneath almost everything.

**Outcomes (by the end):**

- Debug DNS beyond “flush it”: records, TTL, recursion vs authority, split DNS patterns.
    
- Understand directory as an **identity + authorization database** (users, groups, roles) and how that maps to access.
    
- Explain (and troubleshoot) **auth vs authorization**: MFA, SSO, tokens, Kerberos/NTLM pattern recognition.
    
- Understand email flow and modern deliverability controls (SPF/DKIM/DMARC) at a conceptual level.
    
- Support core services: SMB shares, printers, RDP/VPN, and “zero trust” as a model.
    

---

# Module 13: Name and Directory Services

## 13.1 DNS “deep-ish” (what MSP techs actually need)

### A) Records you see in real tickets

Teach a “top 10” set:

- **A / AAAA**: name → IPv4/IPv6
    
- **CNAME**: alias → canonical name
    
- **MX**: where mail should go
    
- **TXT**: “misc text,” but critical for SPF/DKIM/DMARC and verification
    
- **SRV**: service discovery (common in AD and some apps)
    
- **PTR**: reverse lookup (IP → name), used in some mail/security contexts
    

**MSP translation:** most SaaS onboarding failures are “wrong records” + caching.

---

### B) TTL + caching (why “we changed it” doesn’t mean “it’s changed”)

- **TTL** is “how long resolvers can keep the answer”
    
- DNS changes propagate _over time_, and different resolvers cache independently
    

**Failure fingerprints:**

- Some users see the new site, others hit the old one
    
- Works on phone hotspot but not office (different resolver path/caches)
    
- “It fixed itself overnight” (TTL expiry)
    

---

### C) Recursive vs authoritative (who answers, who knows)

- **Authoritative server**: source of truth for a domain (holds the zone)
    
- **Recursive resolver**: goes and finds answers on your behalf (ISP, corporate DNS, public resolvers)
    

**Common MSP patterns:**

- Internal DNS differs from public DNS (**split DNS**)
    
- Resolver filtering/security blocks categories/domains
    
- Misconfigured forwarders cause slow/failed lookups
    

---

### D) Split DNS (the #1 MSP landmine)

Split DNS = internal clients get one answer, external clients get another.

**Symptoms:**

- Works on-site, fails off-site (or vice versa)
    
- VPN users resolve internal names wrong
    
- SaaS “custom domain” works externally but internal points to old server
    

**First checks:**

- Which resolver is the client using?
    
- Does name resolve differently on/off VPN?
    
- Compare results from internal DNS vs public DNS
    

---

**Module 13.1 mini-checkpoint:**

- Why can a DNS change “not work yet”? (TTL/caching)
    
- What record type is used for SPF? (TXT)
    
- What’s split DNS and why does it break VPN users? (different answers depending on resolver/path)
    

---

## 13.2 Directory concepts (identity store + authorization engine)

### A) What a directory is (no vendor worship)

A directory is:

- An **identity store** (users, devices, service accounts)
    
- An **attribute store** (department, email, group membership)
    
- An **authorization helper** (groups/roles used to grant access)
    

**Core objects to teach:**

- Users, groups, devices/computers
    
- Service accounts (and why they’re sensitive)
    
- Roles (especially in cloud)
    

---

### B) Groups and authorization (how access is actually granted)

- **Authentication** answers “who are you?”
    
- **Authorization** answers “what can you do?”
    

Groups/roles are the bridge:

- Add user to group → user gains access (file share, app, VPN, admin portal)
    
- Remove user → access removed (joiner/mover/leaver processes)
    

**MSP translation:** most access tickets are “user not in correct group” or “group doesn’t map to resource.”

---

**Module 13.2 mini-checkpoint:**

- Directory = identity store or file store? (identity store)
    
- Group membership affects what? (authorization/access)
    
- Why are service accounts risky? (broad permissions + often weak lifecycle controls)
    

---

# Module 14: Authentication and Authorization

## 14.1 Auth vs Authorization (teach this as a reflex)

- **AuthN**: prove identity (password, MFA, certificate, device trust)
    
- **AuthZ**: permissions (roles, groups, ACLs)
    

**MSP translation:** “Can’t log in” ≠ “can’t access.” Don’t chase permissions if auth is failing.

---

## 14.2 MFA, SSO, Tokens (concept level that helps troubleshooting)

### A) MFA

- Something you know + something you have/are  
    **Failure fingerprints:**
    
- User gets MFA prompt loop
    
- Number matching / push not arriving
    
- New phone / time drift / app not registered
    

---

### B) SSO (Single Sign-On)

SSO means: you authenticate once, then other services trust that proof.

**Mental model:**

- An **Identity Provider (IdP)** issues a proof (token/assertion)
    
- Apps/services accept it (Service Providers)
    

**Failure fingerprints:**

- Works in browser, fails in thick client (different token caches/flows)
    
- Sign-in works off network but not on corporate network (proxy/inspection)
    
- User sees repeated login prompts (token not issued/accepted)
    

---

### C) Tokens (the practical concept)

A token is a time-limited “receipt” that says:

- who you are
    
- what you’re allowed to do
    
- when it expires
    
- who issued it
    

**Common MSP patterns:**

- Token expiration causes sudden prompts
    
- Device time drift breaks token/cert validation
    
- Cached tokens cause “it works for me but not for them”
    

---

## 14.3 Kerberos/NTLM (just enough to recognize patterns)

Don’t teach protocol internals—teach symptoms:

**Kerberos (modern domain auth):**

- Time-sensitive (clock skew matters)
    
- Works best with proper DNS + domain connectivity
    

**NTLM (older/fallback):**

- Used when Kerberos can’t be used (name resolution/SPN issues, workgroup scenarios)
    
- Often appears in legacy apps or misconfigurations
    

**MSP translation:** if domain auth is acting weird, check **time sync + DNS + domain connectivity** first.

---

## 14.4 Least privilege + RBAC (how to keep environments sane)

- **Least privilege**: only what’s needed, only when needed
    
- **RBAC**: role-based access control (assign role → get permissions bundle)
    

**Why techs should care:**

- Reduces blast radius
    
- Makes troubleshooting clearer (fewer mystery permissions)
    
- Prevents “everyone is local admin” anti-pattern
    

---

**Module 14 mini-checkpoint:**

- MFA is part of auth or authorization? (auth)
    
- Why does time sync matter for domain auth and TLS? (tickets/cert validity)
    
- Why does SSO fail in one app but not another? (different flows, token cache, app trust settings)
    

---

# Module 15: Core Business Services (MSP daily bread)

## 15.1 Email flow (conceptual but useful)

### A) The simplest mail journey

1. Sender’s mail system looks up recipient domain’s **MX**
    
2. Connects via **SMTP**
    
3. Filtering happens (sender, recipient side, sometimes both)
    
4. Mailbox receives; client connects to read (IMAP/POP/Exchange protocols depending on platform)
    

**MSP translation:** delivery issues can be DNS (MX), reputation/filtering, or client config.

---

### B) Spam filtering + deliverability (SPF/DKIM/DMARC conceptually)

Teach as three checks:

- **SPF**: “is this server allowed to send for this domain?” (TXT record policy)
    
- **DKIM**: “is this message signed by the domain?” (cryptographic signature)
    
- **DMARC**: “what should receivers do if SPF/DKIM fail?” + reporting
    

**Failure fingerprints:**

- Outbound mail goes to spam suddenly (reputation, SPF/DKIM misalignment)
    
- New vendor can’t send on behalf of domain (SPF not updated)
    
- Spoofing incidents (DMARC not enforced)
    

**First checks:**

- Confirm DNS records exist and match expected values
    
- Verify which service is actually sending mail (source changes break SPF)
    
- Look at headers (high-level) to see pass/fail indicators
    

---

**Module 15.1 mini-checkpoint:**

- Which DNS record points to mail servers? (MX)
    
- Which record type commonly holds SPF/DMARC? (TXT)
    
- What does DKIM prove? (message signed; integrity/authenticity from domain)
    

---

## 15.2 File sharing (SMB) + permissions

### A) SMB basics MSPs need

- SMB is the common Windows file sharing protocol (TCP 445)
    
- Access depends on: network reachability + authentication + authorization
    

**Failure fingerprints:**

- Prompts for credentials repeatedly (auth/token/SSO issue)
    
- “Access denied” (authorization/ACL)
    
- Slow browsing / timeouts (network/latency/DFS issues in some environments)
    

**First checks:**

- Can you reach the server by name and IP? (DNS/L3)
    
- Can you authenticate? (identity)
    
- Does the user/group have access? (permissions)
    

---

### B) Permission model (conceptual)

- **Share permissions** (coarse gate) + **NTFS permissions** (fine control)
    
- Group-based access beats user-by-user grants
    

**MSP translation:** stop “fixing” access by granting Everyone Full Control.

---

**Module 15.2 mini-checkpoint:**

- SMB uses which port? (445)
    
- “Can see share but can’t open folder” → usually? (NTFS authorization)
    
- Why prefer groups? (manageable + auditable + least privilege)
    

---

## 15.3 Printers as a network service (the “pipeline” reminder)

Printer issues often involve:

- Name/IP resolution (DNS/DHCP)
    
- Port configuration (TCP/IP vs WSD)
    
- Driver/spooler service
    
- Printer sleep/offline
    

**First checks:**

- Can you ping printer IP?
    
- Is the port correct and stable (static/reserved IP)?
    
- Is spooler healthy?
    

---

## 15.4 Remote access: RDP, VPN, and “zero trust” concept

### A) RDP (Remote Desktop)

- RDP is a remote session protocol (commonly TCP 3389, sometimes behind gateways)  
    **Failure fingerprints:**
    
- Can’t connect (network/port)
    
- Connects then drops (session/timeout, policy, unstable link)
    
- Credential issues (auth)
    

**First checks:**

- Reachability to host
    
- User allowed (Remote Desktop Users group / policy)
    
- NLA/credential context issues
    

---

### B) VPN (tunnel + routing + DNS behavior)

Teach VPN as three things:

1. **Tunnel establishment** (session)
    
2. **Routes** (what traffic goes into tunnel)
    
3. **DNS** (what names resolve to internal resources)
    

**Failure fingerprints:**

- VPN connects but nothing internal works (routes/DNS)
    
- Only some apps work (split tunnel, firewall, DNS split)
    
- Frequent disconnects (session stability)
    

---

### C) Zero trust (conceptual, for MSP framing)

Zero trust is the idea that:

- Network location alone isn’t trusted
    
- Access decisions use identity, device posture, and policy
    
- VPN is not always the “magic on/off switch” anymore
    

**MSP translation:** expect more “conditional access/device compliance” issues than classic LAN-only assumptions.

---

**Module 15 mini-checkpoint:**

- VPN connected but can’t resolve internal names → likely? (DNS over VPN / split DNS)
    
- RDP fails but ping works → likely? (port/firewall/NLA)
    
- Zero trust shifts problems toward what layer? (identity/policy more than pure network)
    

---

# Perception of Choice: Services entry paths

### Option A: **DNS & Directory First**

Start with DNS + directory → then auth → then email/SMB/RDP/VPN

### Option B: **Auth First**

Start with auth/SSO/MFA → then directory → then service-specific troubleshooting

### Option C: **Business Services First**

Start with email/SMB/remote access → then backfill DNS/directory/auth as “root causes”

All roads lead to the same mental model: **services sit on DNS + identity + network**.

---

# Practical add-ons (MSP-ready)

- **DNS quick reference:** record types + TTL + recursion vs authority + split DNS checklist
    
- **Auth triage card:** auth vs authorization + MFA/SSO/token failure patterns
    
- **Email deliverability card:** SPF/DKIM/DMARC symptoms + what to check first
    
- **Remote access decision tree:** tunnel/routes/DNS + RDP reachability/auth/policy