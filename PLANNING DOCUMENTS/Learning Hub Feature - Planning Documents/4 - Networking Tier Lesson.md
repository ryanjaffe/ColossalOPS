## Networking Tier (Goal + outcomes)

**Goal:** techs use OSI as a _troubleshooting map_ to isolate failures fast. They can explain the “packet journey,” test the right layer with the right tool, and avoid random clicking.

**Outcomes (by the end):**

- Explain what **IP/subnet/gateway/DNS/DHCP** do and recognize their failure patterns.
    
- Distinguish **port vs protocol** and **client/server** roles in real tickets.
    
- Use OSI layers to answer: “Where is the break?” in under 2–5 minutes.
    
- Run a small set of tools (ping, traceroute, ipconfig/ifconfig, nslookup/dig, port test, curl/browser dev tools) and interpret results.
    
- Tell the full story of “I type a URL” and map each step to an OSI layer.
    

---

# Module 10: Networking Primitives (the minimum vocabulary)

### 10.1 IP, Subnet, Gateway — “your street address, neighborhood, and exit”

Teach with a consistent analogy:

- **IP address** = your house address
    
- **Subnet mask/prefix** = your neighborhood boundary (who’s “local”)
    
- **Default gateway** = the exit to other neighborhoods (router)
    

**Failure fingerprints (MSP common):**

- Wrong IP/subnet → can’t reach local resources or weird partial connectivity
    
- Wrong gateway → can reach local devices, not the internet/other networks
    
- Duplicate IP → intermittent connectivity, “it works then dies”
    

**Fast checks:**

- Confirm IP/subnet/gateway on the endpoint
    
- Compare to known-good device on same network
    

---

### 10.2 DNS — “the phonebook” (and why it’s always guilty until proven innocent)

- DNS turns names into IPs (and sometimes vice versa)
    
- Apps usually talk to **names**, not raw IPs
    

**DNS failure fingerprints:**

- “Internet works by IP but not by name”
    
- One app/site fails, others work (split DNS, filtering, cached bad record)
    
- New site deployment not reachable (TTL/caching)
    

**Fast checks:**

- Test name resolution (nslookup/dig)
    
- Try alternate DNS (as a diagnostic, not a permanent fix)
    
- Test by IP vs by name
    

---

### 10.3 DHCP — “automatic addressing”

- DHCP hands out IP, subnet, gateway, DNS, lease time
    
- It’s a convenience service; if it’s wrong, _everything downstream looks broken_
    

**DHCP failure fingerprints:**

- “169.254.x.x” (self-assigned/APIPA) → DHCP not reached
    
- Endpoint gets an IP but wrong DNS/gateway options → consistent failures across many users
    
- Lease conflicts → intermittent weirdness
    

**Fast checks:**

- Renew lease
    
- Compare DHCP options to known good
    
- Check scope exhaustion / rogue DHCP
    

---

### 10.4 Ports vs Protocols + Client/Server (MSP reality)

- **Protocol** = the “language” (TCP, UDP, HTTP, SMB)
    
- **Port** = the “door number” for a service (443, 80, 53, 445, 3389)
    
- **Client** initiates; **server** listens
    

**Common MSP misunderstandings you fix early:**

- “Port 443 is open” doesn’t guarantee the _app_ works (could be TLS/cert/L7 issue)
    
- “Ping fails” doesn’t always mean down (ICMP may be blocked)
    

---

**Module 10 mini-checkpoint:**

- Can reach IPs but not names → likely? (DNS)
    
- 169.254.x.x on Windows → likely? (DHCP failure)
    
- Can reach local printer but not websites → likely? (gateway/DNS depending on symptoms)
    

---

# Module 11: OSI Model for Troubleshooting (the map, not trivia)

### 11.0 The OSI rule of thumb (teach this as the habit)

When troubleshooting:

1. **Start at the highest layer that matches the symptom**
    
2. If unclear, **walk down** until something fails
    
3. Fix at the _lowest failing layer_ (because higher layers depend on it)
    

Also teach: **Don’t skip layers**. Verify assumptions.

---

## Layer-by-layer: what it is, what breaks, what to test

### L1 Physical — “is there a usable signal?”

**What it is:** cables, radio signal, link negotiation, power to NICs/switch ports  
**Breaks look like:**

- No link light / “network cable unplugged”
    
- Wi-Fi connected but weak/unstable, lots of drops
    
- Speed negotiating down (1G → 100M)
    

**Fast tests:**

- Link lights, swap cable/port, bypass dock
    
- Wi-Fi RSSI/signal strength, move closer, switch bands (2.4/5/6GHz)
    

---

### L2 Data Link — “are we talking on the local segment?”

**What it is:** MAC addresses, switching, VLANs, ARP  
**Breaks look like:**

- Connected but can’t reach gateway (even with correct IP)
    
- Works on one switch port but not another (VLAN mismatch)
    
- Intermittent “can’t find device” on LAN
    

**Fast tests:**

- Check VLAN assignment on the port/AP (if you have access)
    
- Flush/inspect ARP; look for duplicate IP symptoms
    
- Try reaching the default gateway’s MAC/ARP behavior (conceptually)
    

---

### L3 Network — “can packets route to the destination network?”

**What it is:** IP routing, subnets, ICMP, path selection  
**Breaks look like:**

- Can reach gateway but not beyond
    
- Site-to-site routing issues, wrong subnet mask
    
- Traceroute dies at a specific hop
    

**Fast tests:**

- Ping gateway, then ping a known public IP
    
- Traceroute to see where it stops
    
- Validate subnet/gateway consistency vs known good
    

---

### L4 Transport — “can we establish the right kind of connection?”

**What it is:** TCP vs UDP, ports, session establishment, firewalls/NAT  
**Breaks look like:**

- “Connection timed out” (blocked port / no response)
    
- App fails but browsing works (different ports/protocols)
    
- VPN connects but specific apps fail (split tunnel/firewall rules)
    

**Fast tests:**

- Test TCP port reachability (443/3389/445 as needed)
    
- Compare behavior on different network (hotspot test)
    
- Check endpoint firewall/EDR blocks (common in MSP land)
    

---

### L5 Session — “does the conversation stay alive?”

**What it is:** session state, reconnect behavior, VPN tunnels concept  
**Breaks look like:**

- Frequent disconnects, re-auth loops
    
- RDP drops after a minute, VPN tunnel flaps
    
- Works briefly then dies (stateful firewall/timeouts)
    

**Fast tests:**

- Look for idle timeouts, keepalive issues (conceptually)
    
- Test stability over time (continuous ping vs app session)
    
- Try alternate network to isolate stateful middlebox issues
    

---

### L6 Presentation — “are we agreeing on format and security?”

**What it is:** TLS/SSL, certificates, encoding/compression  
**Breaks look like:**

- Certificate warnings, “cannot establish secure connection”
    
- Only fails on corporate network (TLS inspection / missing root CA)
    
- Garbled characters/data parsing issues (encoding mismatch)
    

**Fast tests:**

- Check device time/date (kills cert validation)
    
- Identify inspection proxy/root CA deployment issues
    
- Browser certificate viewer / app trust store behavior
    

---

### L7 Application — “does the service actually work?”

**What it is:** HTTP(S), SMTP, SMB, RDP, DNS (as an app), APIs  
**Breaks look like:**

- 401/403/500 errors, auth failures
    
- “Mailbox can’t be reached” (SMTP/Autodiscover/identity chain)
    
- SMB share prompts for creds repeatedly (auth + SMB)
    

**Fast tests:**

- Try the service from another device/user
    
- Check service health/status (M365, ISP, vendor)
    
- Validate app configuration (proxy settings, endpoints, cached creds)
    

---

**Module 11 mini-checkpoint:**

- You can ping the gateway but DNS fails → which layers? (L3 OK, L7 DNS app failing / L7+)
    
- Website gives cert error only at office → likely layer? (L6, possibly L4 if inspection blocks)
    
- Wi-Fi shows connected but no internet and link speed is low → start where? (L1/L2)
    

---

# Module 12: Packet Journey (end-to-end story)

### 12.1 “I type a URL” — the story (teach as a timeline)

1. **L7**: Browser wants `https://example.com`
    
2. **DNS lookup** happens (**L7 app**, riding on UDP/TCP **L4**, on IP **L3**)
    
3. Browser opens **TCP** connection to IP:443 (**L4**)
    
4. **TLS handshake** validates certificate + negotiates encryption (**L6**)
    
5. Browser sends **HTTP request** (GET/POST) (**L7**)
    
6. Response comes back; browser renders content (**L7**)
    

**Important MSP insight:** many “internet issues” are actually **DNS** or **TLS** or **proxy** issues, not “the internet is down.”

---

### 12.2 Where OSI shows up in real tools (tie the story to diagnostics)

Use “which step fails?” as the guiding question:

- **Check link / Wi-Fi quality (L1):** signal strength, link lights, negotiated speed
    
- **Check IP config (L3):** IP/subnet/gateway from `ipconfig`
    
- **Check DNS (L7/L4):** `nslookup example.com`
    
- **Check reachability (L3):** `ping` a public IP
    
- **Check path (L3):** `traceroute`
    
- **Check port (L4):** test TCP 443 reachability
    
- **Check TLS (L6):** browser cert details / time sync
    
- **Check HTTP (L7):** `curl`/browser dev tools (status codes)
    

Teach it as a decision tree:

- If name fails → DNS branch
    
- If IP ping fails → routing branch
    
- If port fails → firewall/NAT branch
    
- If TLS fails → cert/time/inspection branch
    
- If HTTP returns 403/500 → app/auth/server branch
    

---

### 12.3 “Packet journey” variants (great for labs)

- **Teams call**: DNS → UDP/TCP mix → NAT traversal → jitter sensitivity (L4/L5 emphasis)
    
- **SMB file share**: DNS → TCP 445 → auth tokens → permissions (L4 + identity overlap)
    
- **VPN**: tunnel establishment (L5) + route injection (L3) + DNS behavior changes (L7)
    

---

**Module 12 mini-checkpoint:**

- DNS resolves, TCP connects, TLS fails → what layers are implicated? (L6 primarily)
    
- TCP 443 blocked but ping works → what layer? (L4)
    
- HTTP returns 403 → what layer? (L7 auth/permissions)
    

---

# Perception of Choice: OSI-first vs Packet-journey-first

### Option A: **OSI-first**

Teach layers as buckets, then plug primitives/tools into each bucket, then do packet journey as capstone.

### Option B: **Packet-journey-first**

Teach the URL story first, then introduce OSI as “labels for each step,” then go layer-by-layer for troubleshooting.

Same competencies, different narrative.

---

# Practical add-ons that make this tier feel real

- **1-page OSI Troubleshooting Map:** layer → symptoms → first 2 tests → common MSP causes
    
- **“I type a URL” flow card:** DNS → TCP → TLS → HTTP with checkpoints
    
- **Port/Protocol cheat sheet:** 53, 80, 443, 445, 3389, 25/587, etc.
    
- **Ticket scripts:** what to ask users (“Does it work on hotspot?” “Does it fail by name or IP?”)