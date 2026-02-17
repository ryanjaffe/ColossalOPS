## Foundation Tier (Goal + outcomes)

**Goal:** learners stop treating IT as magic. They can explain, at a high level, **what data is**, **how it’s represented**, and **how it physically moves**—and they can use that intuition later for OSI/network/security troubleshooting.

**Outcomes (by the end):**

- Convert between **binary / decimal / hex** (at least for small numbers) and explain why hex is everywhere.
    
- Explain **text encoding** (ASCII vs Unicode/UTF-8) and why “garbage characters” happen.
    
- Explain **bits on a wire / in the air**: why signal quality matters, and what noise/attenuation/interference look like in real life.
    
- Explain the difference between **compression vs encryption vs hashing**, and what each is used for.
    
- Tell a coherent story of **TLS**: what it protects, what certificates do, and what “handshake” roughly means.
    

---

# Module 1: Bits, Bytes, and Number Systems (Numbers Path)

### 1.1 What is a bit, really?

- A **bit** is a yes/no state (0/1). Physically it’s represented by something measurable: voltage high/low, light on/off, radio phase shift, magnetization direction, etc.
    
- A **byte** is 8 bits (a convenient chunk historically tied to character storage and CPU design).
    

**MSP translation:** Most “speed” and “size” conversations are just _how many bits per second_ or _how many bytes stored_.

---

### 1.2 Binary, Decimal, Hex: the “3 lenses”

Teach it as: “Same number, different clothing.”

**Binary (base-2):** good for machines  
**Decimal (base-10):** good for humans  
**Hex (base-16):** good for humans reading machine-y values

**Micro-skill:** convert a byte both ways:

- Binary `11110000` = Hex `F0` (because 1111 = F, 0000 = 0)
    
- Hex is shorthand: **1 hex digit = 4 bits** (a “nibble”)
    

**Why MSP techs care:**

- **MAC addresses**: 48 bits → shown as 12 hex characters (e.g., `A4:5E:60:...`)
    
- **IPv6**: 128 bits → shown in hex groups (`2001:0db8:...`)
    
- **Memory dumps / error codes**: `0x...` values because bytes align cleanly into hex.
    

---

### 1.3 ASCII vs Unicode vs UTF-8 (without drowning them)

**ASCII:** older 7-bit set (128 chars).  
**Unicode:** a huge catalog of characters (“code points”).  
**UTF-8:** a way to store Unicode using 1–4 bytes per character.

**Practical intuition:**

- “It looks fine in one app but broken in another” → encoding mismatch.
    
- Emojis and non-Latin scripts often take **multiple bytes**, which matters for limits, filenames, and legacy systems.
    

**Quick demo idea (no tooling needed):**

- Show “€” and explain it’s not in original ASCII.
    
- Explain why `ñ` sometimes becomes `Ã±` (classic double-encoding symptom).
    

---

### 1.4 Bits vs Bytes, and the “kilo confusion”

- Network speeds are usually **bits**: `100 Mbps`
    
- File sizes are usually **bytes**: `100 MB`
    
- **8 bits = 1 byte** → `100 Mbps` is _at most_ `12.5 MB/s` before overhead.
    

**kB vs KiB:**

- kB = 1,000 bytes (decimal, used by storage vendors often)
    
- KiB = 1,024 bytes (binary, used by OS reporting often)
    

**MSP translation:** “Why is my 1TB drive only ~931GB?” → decimal vs binary reporting.

---

### 1.5 A mental model for “throughput vs latency”

- **Throughput** = how much per second (hose width)
    
- **Latency** = delay (time to first drop)
    

**MSP translation:** Teams call quality issues can be latency/jitter even if throughput is fine.

---

**Module 1 mini-checkpoint (5–10 min):**

- Convert `11010110` to hex (answer: `D6`)
    
- If a download link is 80 Mbps, what’s the best-case MB/s? (80/8 = 10 MB/s)
    
- Why do MAC addresses use hex? (compact 4-bits-per-character representation)
    

---

# Module 2: Data as Signals (Signals Path)

### 2.1 Digital data rides on analog reality

Even “digital” uses **analog signals** underneath. The receiver decides “is this closer to 0 or 1?”

**Key idea:** reliability comes from **separation** between 0 and 1 + error handling.

---

### 2.2 Three common media stories

Teach with a consistent pattern: _how it carries info + what breaks it._

**Copper (Ethernet):**

- Electrical signals, susceptible to EMI, distance limits.
    
- Issues: bad terminations, crushed cable, crosstalk, cheap splitters.
    

**Fiber:**

- Light pulses, great distance and EMI immunity.
    
- Issues: dirty connectors, tight bends, damaged ends.
    

**Radio (Wi-Fi):**

- Shared medium, competing talkers, reflections.
    
- Issues: interference, channel overlap, walls, congestion.
    

---

### 2.3 Analog vs Digital, and why “sampling” matters

- **Sampling**: taking measurements at intervals (audio/video and also many telemetry systems)
    
- If you sample too slowly you miss detail (intuition only, no math needed)
    

**MSP translation:** choppy audio/video is often packet loss/jitter _or_ Wi-Fi contention—sampling idea helps explain “it’s not just speed.”

---

### 2.4 Noise, interference, attenuation: the holy trio

**Noise:** random garbage added to the signal  
**Interference:** other signals colliding/competing  
**Attenuation:** signal weakens over distance/material

**What it looks like in real MSP life:**

- Weak Wi-Fi in conference room → attenuation + reflections + interference
    
- Ethernet negotiates down to 100/10 Mbps → cable/termination/noise
    
- “It works until the microwave runs” → interference (2.4 GHz Wi-Fi)
    

---

### 2.5 Signal quality concepts that map later to troubleshooting

Keep it non-mathy but real:

- **SNR (signal-to-noise ratio)**: higher is better
    
- **Errors happen** → systems retransmit or lower speed to cope
    
- **Half-duplex vs full-duplex** (just enough to explain why collisions were a thing and why Wi-Fi behaves differently than wired)
    

---

**Module 2 mini-checkpoint (5–10 min):**

- Why can Wi-Fi feel “slow” even with a strong signal? (congestion/interference/shared medium)
    
- Why might a cable run work at 100 Mbps but not 1 Gbps? (noise/crosstalk/termination quality)
    
- Why is fiber preferred in noisy industrial environments? (immune to EMI)
    

---

# Module 3: Compression, Encryption, and Hashing (Conceptual Security Foundations)

Teach this as a **3-tool belt**. Same data, different goals.

## 3.1 Compression = “smaller”

- Goal: reduce size, faster transfer/storage
    
- Examples: ZIP, PNG/JPEG, video codecs
    
- Tradeoff: time to compress/decompress; sometimes lossy (JPEG), sometimes lossless (ZIP)
    

**MSP translation:** compressed backups vs encrypted backups aren’t the same thing.

---

## 3.2 Encryption = “secret”

- Goal: confidentiality (only intended parties can read)
    
- Uses a **key** to scramble/unscramble
    
- Examples: BitLocker, TLS, VPN tunnels
    

**Important intuition:** encrypted data can look like random noise; that’s normal.

---

## 3.3 Hashing = “fingerprint”

- Goal: integrity checking and identity verification
    
- One-way “digest” of data; tiny change → totally different hash
    
- Examples: file integrity checks, password storage (hash + salt), verifying downloads
    

**Password vs hash:**

- Password: secret you know
    
- Hash: non-reversible fingerprint of that secret (ideally)
    

**MSP translation:** You _cannot_ “decrypt a hash.” You can only guess inputs and compare hashes.

---

## 3.4 How they combine (what techs actually see)

- **TLS**: uses encryption + integrity checks (and certificates for identity)
    
- **Backups**: may be compressed for size, encrypted for secrecy, hashed for verification
    
- **Software downloads**: vendor provides hash so you can verify integrity
    

---

# Module 4: TLS at a high level (Just enough to debug confidently)

### 4.1 What TLS is protecting

TLS protects:

- **Confidentiality** (encryption)
    
- **Integrity** (tamper detection)
    
- **Server identity** (certificate)
    

It does **not** guarantee:

- The site is “good” (just that it’s the holder of that cert/domain)
    
- Your endpoint isn’t compromised
    

---

### 4.2 The story of a TLS connection (narrative version)

1. Client connects to server and says “here are the crypto options I support”
    
2. Server replies “here’s the option we’ll use + my certificate”
    
3. Client checks certificate validity (trusted issuer, correct domain, not expired/revoked)
    
4. They establish shared session keys
    
5. Now traffic is encrypted and integrity-checked
    

**MSP translation:** Most “certificate errors” are:

- wrong time/date on endpoint
    
- expired cert
    
- domain mismatch
    
- untrusted CA (inspection proxy or missing root)
    
- middlebox breaking TLS (SSL inspection, captive portal, proxy)
    

---

### 4.3 Where this shows up in real troubleshooting

- Browsers: “Your connection is not private” (cert chain/dates)
    
- Apps: “Can’t validate server” (missing root CA / interception)
    
- Wi-Fi captive portals: TLS blocks the login redirect until you hit a plain HTTP page
    
- Firewall inspection: can cause weird, app-specific failures
    

---

**Module 3–4 mini-checkpoint:**

- Which tool makes data smaller? (compression)
    
- Which keeps data secret? (encryption)
    
- Which detects tampering? (hashing/integrity)
    
- Why does a wrong system clock break TLS? (cert validity dates)
    

---

# Perception of Choice: How to package it

Give two “starting quests”:

### Option A: **Numbers First**

1. Bits/bytes + number systems
    
2. Encoding + sizes/speeds
    
3. Then signals + noise
    
4. Then crypto primitives + TLS
    

### Option B: **Signals First**

1. Signals + media + interference
    
2. Then bits/bytes (what the signal represents)
    
3. Then encoding + sizes/speeds
    
4. Then crypto primitives + TLS
    

Same destination, different “feel.”

---

# Deliverables you can include (to make it feel like a real course)

- 1-page **Conversion Cheat Sheet** (bin/hex, bits↔bytes, Mbps→MB/s)
    
- 1-page **Signal Troubleshooting Intuition** (noise/interference/attenuation symptoms)
    
- 1-page **Crypto Decision Tree** (“Do I need smaller? secret? fingerprint?”)
    
- A short **TLS error decoder** (clock, domain mismatch, untrusted CA, inspection, captive portal)