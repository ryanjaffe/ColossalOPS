## Foundation Tier: How computers represent and move information

1. **Bits, Bytes, and Number Systems**
    

- Binary/hex, ASCII/Unicode, kilobytes vs kibibytes
    
- Why hex shows up in MACs, IPv6, memory dumps
    

2. **Data as Signals**
    

- Voltage/light/radio, analog vs digital, sampling concept
    
- Noise, interference, attenuation (sets up Wi-Fi + cabling intuition)
    

3. **Compression, Encryption, and Hashing (conceptual)**
    

- “Smaller,” “secret,” “fingerprint” — and why they’re different
    
- TLS at a high level, passwords vs hashes, integrity vs privacy
    

**Perception-of-choice option:** “Do I want to start with _Numbers_ or _Signals_ first?” (both required, just reordered)

---

## Hardware Tier: Where the bits live

4. **Computer Components and Data Flow**
    

- CPU/RAM/storage/GPU, buses, what “bottleneck” really means
    
- Why RAM issues feel different than disk issues
    

5. **Storage and Filesystems**
    

- HDD vs SSD/NVMe, partitions, UEFI/BIOS basics
    
- NTFS permissions concept, corruption, SMART, encryption at rest
    

6. **Peripherals and Drivers**
    

- Drivers, printing pipeline basics, USB, display, audio
    
- “It worked yesterday” patterns (updates, driver changes)
    

---

## OS Tier: How the operating system turns hardware into services

7. **What an OS Does**
    

- Kernel vs user space, processes/threads, services/daemons
    
- Memory, scheduling, device abstraction
    

8. **Identity on a Machine**
    

- Local accounts, groups, UAC, tokens (conceptually)
    
- Why “Run as admin” works sometimes and fails other times
    

9. **Troubleshooting the OS (baseline toolkit)**
    

- Logs (Event Viewer concept), Task Manager, safe mode, recovery
    
- “Symptoms → subsystem” mapping
    

---

## Networking Tier: OSI model as the _map_

Teach OSI as a _troubleshooting organizer_, not trivia.

10. **Networking Primitives**
    

- IP, subnet, gateway, DNS, DHCP: what they do and how they fail
    
- Ports vs protocols, client/server
    

11. **OSI Model for Troubleshooting**
    

- L1 Physical: cables, Wi-Fi signal, duplex, link lights
    
- L2 Data Link: MAC, switching, VLAN idea, ARP
    
- L3 Network: IP routing, subnet mistakes, ICMP
    
- L4 Transport: TCP vs UDP, sessions, firewalls/ports
    
- L5 Session: connection state, VPN tunnels concept
    
- L6 Presentation: TLS/SSL, encoding, cert basics
    
- L7 Application: HTTP(S), SMTP, SMB, RDP, DNS-as-app
    

12. **Packet Journey (end-to-end story)**
    

- “I type a URL” → DNS → TCP/TLS → HTTP → response
    
- Where each OSI layer shows up in real tools
    

**Perception-of-choice option:** “OSI-first” vs “Packet-journey-first” (same content, different narrative)

---

## Services Tier: The stuff MSPs touch daily

13. **Name and Directory Services**
    

- DNS deep-ish: records, TTL, recursive vs authoritative
    
- Directory concepts: identity store, groups, authorization
    

14. **Authentication and Authorization**
    

- MFA, SSO, tokens at a concept level (Kerberos/NTLM just enough to recognize patterns)
    
- Least privilege, role-based access
    

15. **Core Business Services**
    

- Email flow (SMTP, spam filtering, SPF/DKIM/DMARC conceptually)
    
- File sharing (SMB), printers as a network service
    
- Remote access (RDP, VPN, zero trust concept)
    

---

## Cloud Tier: Same fundamentals, different plumbing

16. **Cloud Fundamentals for Techs**
    

- “Someone else’s computer,” regions, identity, service boundaries
    
- Shared responsibility model
    

17. **Microsoft 365 / SaaS Architecture (high-level)**
    

- Tenant, licensing, service health, identity tie-in, conditional access basics
    
- Typical failure points (auth, DNS, device compliance, service outage)
    

---

## Security Tier: Defensive thinking embedded throughout

18. **Threats and Controls (mapped to the stack)**
    

- Malware/ransomware, phishing, credential theft
    
- Controls at each layer: EDR (endpoint), firewall (network), MFA (identity), backups (recovery)
    

19. **Logging and Evidence**
    

- What logs exist where (endpoint/network/cloud)
    
- Timeline mindset, don’t destroy evidence, what “good notes” look like
    

---

## Troubleshooting Tier: The “MSP technician brain”

20. **A Repeatable Troubleshooting Framework**
    

- Define symptom, scope, last-known-good, isolate layers, test hypotheses
    
- Reproduce, rollback, document, prevent recurrence
    

21. **Tools Mapped to OSI**
    

- L1–L2: cable tester, Wi-Fi analyzer, switch port status
    
- L3: ping, traceroute, route tables
    
- L4: netstat, port tests, firewall rules
    
- L7: curl/browser dev tools, mail headers, nslookup/dig
    

22. **Scenario Labs (capstones)**
    

- “User can’t reach payroll site” (DNS vs firewall vs TLS cert)
    
- “Teams calls choppy” (Wi-Fi/L1-L4)
    
- “New user can’t sign in” (identity/SSO/MFA)
    
- “Mapped drive failing” (SMB/auth/VPN)