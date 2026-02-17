## Hardware Tier (Goal + outcomes)

**Goal:** techs can map symptoms to the right hardware subsystem, speak confidently about performance bottlenecks, and handle the most common MSP hardware tickets without guesswork.

**Outcomes (by the end):**

- Explain the roles of **CPU/RAM/storage/GPU** and the “data path” between them.
    
- Diagnose common bottlenecks using a few metrics (CPU %, RAM pressure, disk queue/IOPS, thermals).
    
- Distinguish **RAM failures vs disk failures vs CPU/thermal throttling** by symptom.
    
- Understand **UEFI/BIOS**, partitions, filesystems, and why storage “lies” about capacity.
    
- Recognize early drive failure (SMART) and handle corruption/recovery safely.
    
- Understand **drivers** as translators, and debug “it worked yesterday” changes.
    
- Handle peripherals (USB/display/audio/printing) with a repeatable approach.
    

---

# Module 1: Computer Components and Data Flow

### 1.1 The “Factory” model (fast intuition)

Use a consistent analogy:

- **CPU** = workers doing calculations (good at many small tasks quickly)
    
- **RAM** = workbench (fast, temporary)
    
- **Storage** = warehouse (slow-ish, permanent)
    
- **GPU** = specialized assembly line for parallel workloads (graphics/video/AI)
    
- **Buses** = hallways/roads between departments (PCIe, memory bus, SATA, USB)
    

**Core idea:** performance issues happen when _one part can’t feed another fast enough_.

---

### 1.2 What “bottleneck” actually means (MSP version)

A bottleneck is _the limiting resource_ at a moment in time. It changes by workload.

Common bottlenecks:

- **CPU-bound**: high CPU%, low disk activity
    
- **Memory-bound**: high RAM use, paging, “hard faults,” stutters
    
- **Disk-bound**: high disk active time, long queues, slow app launch
    
- **Network-bound** (ties to OSI later): slow downloads, SaaS lag with low local usage
    
- **Thermal/power-bound**: performance drops after a few minutes, fans blasting
    

**MSP translation:** “My computer is slow” is not a diagnosis—your job is to find _which pipe is clogged_.

---

### 1.3 Why RAM issues feel different than disk issues

Give techs a “symptom fingerprint” table in their head:

**RAM pressure / paging**

- System feels “sticky” across _everything_
    
- App switching is slow, random freezes, disk activity spikes as it pages
    
- After closing apps, it _often_ improves
    

**Disk bottleneck or failing disk**

- Boot/login/app launches slow
    
- File operations crawl, updates take forever
    
- Disk active time pegged; sometimes clicking noises (HDD)
    
- Can worsen steadily over days/weeks
    

**CPU/thermal throttling**

- Fast at boot, slows after load
    
- Fans loud, laptop hot, performance inconsistent
    
- “Only slow during calls / when compiling / when many tabs”
    

---

### 1.4 Practical metrics (what to check first)

Keep it tool-light, but concrete:

- CPU: utilization + clock speed drops under load
    
- RAM: total used + “available,” swap/pagefile activity
    
- Disk: active time, response time, queue length, read/write throughput
    
- Thermals: fan behavior, temperature tools if available
    

**Mini-lab idea (no special gear):**

- Open 20 browser tabs + Teams + Excel → observe RAM pressure patterns
    
- Copy a big file locally → observe disk behavior
    

---

**Module 1 mini-checkpoint:**

- If disk is at 100% active time but CPU is low, what’s likely? (disk bottleneck/paging)
    
- Why does more RAM help “multitasking”? (bigger workbench → less paging)
    
- Why can a fast CPU still “feel slow”? (waiting on disk/network/thermals)
    

---

# Module 2: Storage and Filesystems

### 2.1 HDD vs SSD vs NVMe (in MSP language)

- **HDD**: spinning disk; slow random access; cheap; fails mechanically
    
- **SATA SSD**: fast random access; big jump from HDD; SATA is the limit
    
- **NVMe SSD**: very fast; uses PCIe lanes; best for heavy IO workloads
    

**MSP translation:** if a machine “feels old,” the single biggest upgrade is often HDD → SSD.

---

### 2.2 Storage concepts techs actually need

- **Latency vs throughput**: SSD wins huge on latency (random reads)
    
- **IOPS**: “how many small operations per second” (where SSDs shine)
    
- **Write amplification / endurance**: why SSD health matters, but most users won’t hit limits fast
    

---

### 2.3 Partitions, volumes, and “where the OS lives”

Teach with 3 layers:

- **Physical disk** (hardware)
    
- **Partitions** (slices of the disk)
    
- **Volumes/filesystems** (the rules for storing files)
    

Common MSP gotchas:

- “Recovery” partitions, EFI System Partition
    
- Cloning issues: wrong partition layout, boot fails
    
- Running out of space: performance tanks, updates fail
    

---

### 2.4 UEFI/BIOS basics (only what matters)

- BIOS/UEFI starts the computer and hands off to the bootloader
    
- **UEFI + GPT** is modern; **Legacy BIOS + MBR** is older
    
- **Secure Boot**: verifies boot chain; can break some older imaging/drivers
    
- Boot order: why machines sometimes “boot to network” or wrong disk
    

**MSP translation:** when a machine won’t boot after a change, you need to know whether it’s boot config vs OS corruption vs disk failure.

---

### 2.5 Filesystems + permissions (conceptual, not sysadmin-deep)

- Filesystem = how the OS names/locates files + enforces rules
    
- **NTFS permissions concept**: allow/deny, inherited permissions, groups
    
- Share permissions + NTFS permissions combine (often “most restrictive wins” in practice)
    

**MSP translation:** “I can see the folder but can’t open it” is usually permissions or ownership, not a “bug.”

---

### 2.6 Corruption, SMART, and safe handling

**Corruption symptoms:**

- Files won’t open, apps crash accessing specific data
    
- Disk check prompts, odd directory errors
    

**SMART health:**

- SMART provides indicators (reallocated sectors, pending sectors, wear level)
    
- It’s not perfect, but it’s a strong early warning
    

**Safe sequence (MSP best practice):**

1. If drive failure suspected: **backup/image first**
    
2. Then run repairs (chkdsk, filesystem checks) because repairs can worsen a failing disk
    
3. Replace drive if SMART indicates issues or symptoms persist
    

---

### 2.7 Encryption at rest (BitLocker-level understanding)

- Encrypts the disk so data is unreadable without the key
    
- Great for lost/stolen devices; complicates recovery if keys are missing
    
- Key escrow matters (AD/Azure/MDM processes)
    

**MSP translation:** “Drive is fine but data is locked” becomes a process problem (key management), not a hardware problem.

---

**Module 2 mini-checkpoint:**

- Why does low disk space cause weird failures? (no room for temp files, updates, paging)
    
- What’s the safe first step if a drive is clicking or SMART is bad? (backup/image first)
    
- Why can encryption break a “just pull the drive and copy files” plan? (needs key)
    

---

# Module 3: Peripherals and Drivers

### 3.1 What a driver is (simple + accurate)

A **driver** is a translator between OS and hardware. It’s also a common failure point because it sits right at the boundary.

**MSP translation:** many “hardware issues” are actually driver/firmware/OS issues.

---

### 3.2 The “pipeline” approach (works for every peripheral)

Teach a repeatable map:

**Hardware → Driver → OS service → App → User**

Troubleshooting is just finding where the chain breaks.

Examples:

- **Audio**: device → driver → audio service → conferencing app → selected input/output
    
- **Display**: GPU → driver → display settings → cable/dock → monitor
    
- **USB**: port/hub → power → enumeration → driver → app
    
- **Printing** (special case below)
    

---

### 3.3 USB basics that solve 80% of tickets

- USB negotiation + power matters (especially with hubs/docks)
    
- “Charge-only” cables exist
    
- Ports differ (USB2 vs USB3 vs USB-C is connector, not speed)
    
- Device Manager behavior (unknown device, driver install loops)
    

**Common MSP patterns:**

- Dock firmware outdated
    
- Power delivery insufficient
    
- Windows update swaps a driver and breaks stability
    

---

### 3.4 Display/docking quick wins

- Verify input source on monitor
    
- Test cable/port; remove adapters
    
- Dock vs direct connection A/B test
    
- Refresh rate/resolution mismatches
    
- GPU driver update/rollback
    

---

### 3.5 Audio troubleshooting mental model

- Default device + per-app device selection
    
- Permissions (mic access)
    
- Exclusive mode / enhancements
    
- Bluetooth profiles (hands-free vs stereo) and why quality drops
    

---

### 3.6 Printing pipeline basics (MSP-friendly)

Printing looks mystical; make it a pipeline:

**App → Print Spooler → Driver → Port → Network/USB → Printer**

Where it fails:

- Spooler stuck (queue jams)
    
- Driver mismatch
    
- Wrong port (WSD vs TCP/IP)
    
- Network name/IP changed
    
- Printer offline / sleep / DHCP lease changes
    

**MSP translation:** “clear queue + restart spooler + verify port + test by IP” fixes a huge percentage.

---

### 3.7 “It worked yesterday” patterns (change detection)

Most breakages are caused by changes in:

- OS updates (patch Tuesday)
    
- Driver updates (GPU/audio/print)
    
- Firmware updates (docks, printers, BIOS)
    
- Policy changes (GPO/MDM)
    
- New security agent rules (EDR blocking)
    
- User environment changes (new Wi-Fi, new monitor, moved desks)
    

Teach a simple rule:

- **Ask what changed** and **time-box** when it last worked.
    
- If you can’t identify a change, _create one_ (rollback/alternate path/known-good device).
    

---

**Module 3 mini-checkpoint:**

- What’s the universal pipeline for peripherals? (hardware → driver → OS service → app)
    
- Printing problem: what are the top 3 first checks? (queue/spooler, port, driver)
    
- Why do docks cause “random” issues? (power/firmware/USB negotiation complexity)
    

---

# Perception of Choice: Hardware entry paths

Give learners a choice of “quest start,” but all roads lead to the same modules:

### Option A: **Performance Detective**

Start with bottlenecks → then storage → then drivers

### Option B: **Data Guardian**

Start with storage/filesystems → then boot/UEFI → then backup/SMART → then drivers

### Option C: **Peripheral Slayer**

Start with drivers/USB/printing → then loop back to components + storage

Same content, different vibe.

---

# Practical add-ons that make this tier feel real

- **1-page Bottleneck Cheat Sheet** (symptoms → likely subsystem → first metrics)
    
- **Storage Triage SOP** (SMART warning → backup first → test → replace)
    
- **Printing Quick Fix SOP** (spooler/driver/port/IP workflow)
    
- **“What Changed?” checklist** for yesterday-vs-today tickets