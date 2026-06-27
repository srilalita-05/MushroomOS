# MushroomOS vs. Button Mushroom Compost Standard Process
## 100% SOP Alignment Gap Analysis

---

## 🟢 What IS Already Aligned

| SOP Stage | Project Module | Status |
|-----------|---------------|--------|
| Stage 0A — Old Bagasse pH correction + wetting | Phase0A.tsx (Step 1) | ✅ Implemented |
| Stage 0A — New Bagasse weighment | BagasseReceiving.tsx | ✅ Implemented |
| Stage 0A — Old + New dry mix & flippings (count) | Phase0A.tsx (Step 3, flippingCount) | ✅ Implemented |
| Stage 0A — Hopper pass with full water | Phase0A.tsx (Step 3, hopperWater) | ✅ Implemented |
| Stage 0A — Target moisture 68–69% gate | Phase0A.tsx (Step 3 validation ≥68 ≤69) | ✅ Implemented |
| Stage 0A — Heap formation height ≤1.5m | Phase0A.tsx (Step 4, max 1.5m check) | ✅ Implemented |
| Stage 0B — 1st Bunker filling (Ht 2.6–2.7m) | BunkerComposting.tsx (Stage 0B) | ✅ Implemented |
| Stage 0B — 48–60 hr resting, 45–55°C | BunkerComposting.tsx (countdown timer) | ✅ Implemented |
| Stage 0B — Unload trigger ≥58°C & ≥60 hrs | BunkerComposting.tsx (saveSensorData) | ✅ Implemented |
| Stage 0C — Moisture check: ≥68% proceed, <67% mist | BunkerComposting.tsx (handleStage0CSubmit) | ✅ Implemented |
| Stage 0C — Reload to new bunker | BunkerComposting.tsx (targetBunkerId) | ✅ Implemented |
| Stage 0D — 2nd Bunker trigger ≥58°C OR ≥40 hrs | BunkerComposting.tsx (Stage 0D) | ✅ Implemented |
| Stage 1A — Chicken Manure + Gypsum + AS dry mix | RawPreTreatment.tsx (chicken tab) | ✅ Implemented |
| Stage 1A — Rotavator for breaking manure lumps | RawPreTreatment.tsx (rotavatorUsed) | ✅ Implemented |
| Stage 1C-A — Paddy EC washing (EC < 1.5) | RawPreTreatment.tsx (handleRepeatWashing) | ✅ Implemented |
| Stage 1C-A — pH correction to 7.0 | RawPreTreatment.tsx (handleCorrectPh) | ✅ Implemented |
| Stage 1C-A — Pile formation height ≤1.5m | RawPreTreatment.tsx (pileFormation) | ✅ Partial |
| Stage 1C-B — Final mixing (Bagasse + CM + Paddy) | RawPreTreatment.tsx (final tab) | ✅ Implemented |
| Stage 1C-B — Moisture target 73–74% | RawPreTreatment.tsx (73–74% gate) | ✅ Implemented |
| Phase 1A — T0 (Loader Flipping + Dry Turner) | TunnelManagement.tsx (T0 stage) | ✅ Implemented |
| Phase 1A — T1 (immediately after T0, dry turn) | TunnelManagement.tsx (T1 auto-unlock) | ✅ Implemented |
| Phase 1B — T2 after 24hrs, with water | TunnelManagement.tsx (T2 + waterAddedLitres) | ✅ Implemented |
| Phase 1C — Bunker filling immediately after T2 | BunkerComposting.tsx (Reloads tab) | ✅ Partial |
| Phase 2A — Tunnel wash + net/probe prep | TunnelManagement.tsx (Preparation status) | ✅ Partial |
| Phase 2B — Load into tunnel ≥44hrs after reload | TunnelManagement.tsx (Loading status) | ✅ Partial |
| Phase 2C — Tunnel process stages present | TunnelManagement.tsx (Conditioning→Heating→Pasteurization→Cooling) | ✅ Implemented |
| Phase 2D — Unload at 24°C | TunnelManagement.tsx (handleSimulateCooldown) | ✅ Implemented |

---

## 🔴 Gaps — What Is MISSING or WRONG

### GAP 1 — Stage 0A: Rest Timer is Wrong
> **SOP says**: Heap formation + **Rest 8 to 12 hrs** before bunker filling.  
> **Project has**: `heapRestingSeconds` = 10 hrs (correct value) BUT it's only a UI simulation timer, not a hard-blocking gate. The system **does not prevent** moving to Bunker Filling (Stage 0B) before 8 hrs minimum rest is completed.
>
> **Fix needed**: Add an 8-hr minimum rest enforcement. Step 4 of Phase0A should log `heapFormationTime` and the backend (`/api/batches/:id/step4`) must reject Stage 0B start until 8 hrs have elapsed since `step4CompletedAt`.

---

### GAP 2 — Stage 0A: Old Bagasse "1.5 Hr Wetting Rest" Not Tracked
> **SOP says**: Old Bagasse → Weighment + pH correction + Wetting + **1.5 hrs rest** (separate from final heap rest).  
> **Project has**: Only tracks `wettingStart` and `wettingEnd` — no 1.5hr rest enforcement after wetting and before new+old mix.
>
> **Fix needed**: After Step 1 wetting is recorded, add a 1.5hr rest countdown timer. Step 2 (New Bagasse Selection) should only unlock after this 1.5hr window.

---

### GAP 3 — Stage 0B: Flipping count before bunker fill is missing
> **SOP says**: **Flipping – 4** before bunker filling (without water).  
> **Project has**: The BunkerComposting Stage 0B form has no "number of flippings done" input. It goes straight to bunker fill without recording the 4 pre-fill flippings.
>
> **Fix needed**: Add a `preFillingFlipCount` field in Stage 0B form (required = 4, enforced ≥ 4).

---

### GAP 4 — Stage 0C: Fill Height is Wrong
> **SOP says**: On reload (Stage 0C), fill height = **2.2–2.4 m**.  
> **Project has**: `fillHeight` defaults and validates between **2.6–2.7m** (that's Stage 0B height), even in the 0C unloading-reload form.
>
> **Fix needed**: Stage 0C new-bunker fill height must validate to **2.2–2.4m**, NOT 2.6–2.7m. These are different operations.

---

### GAP 5 — Stage 1B: "Conditioned Bagasse + CM Mix" Step Is Separate — Not Modeled
> **SOP says**: After Stage 0D bagasse is conditioned → **Stage 1B** = Add Chicken Manure Mix (CM) on conditioned bagasse + Loader mixing + 2 flippings + Hopper pass (Target: 73% moisture, Temp < 45–50°C). This is a **distinct intermediate step** between bunker output and final mixing.  
> **Project has**: RawPreTreatment "Final Merger" (M8) mixes Bagasse + CM + Paddy all at once. Stage 1B is not a separate module/step — it is absorbed into the final merge without its own checklist.
>
> **Fix needed**: Add Stage 1B as an explicit sub-step in RawPreTreatment between Chicken Manure (M6) and Final Merger (M8): record the conditioned bagasse batch selected, loader used, flip count (2), hopper pass done, moisture ≥73%, temp <50°C.

---

### GAP 6 — Stage 1C-A: Paddy Tilting Cycle Not Tracked
> **SOP says**: Paddy → lagoon water dilution 1:5 → Tilting 1 (2–3 hrs) → drain → fresh water → **Tilting 2 (1 hr)** → transfer back + spread + 2 flippings + pile (≤1.5m) + 2–3 hr rest.  
> **Project has**: Only tracks `lagoonWashed` (checkbox), EC check, and pile formation. **Tilting 1 (2–3 hrs), Tilting 2 (1 hr), drain cycle, and 2–3 hr rest timer** are all missing. These are critical process steps.
>
> **Fix needed**: Add tilt cycle tracking in Paddy Preparation:
> - Tilting 1 duration field (must be 2–3 hrs)
> - Drain lagoon water checkbox
> - Fresh water refill + Tilting 2 duration (1 hr)
> - 2 flippings confirmation
> - 2–3 hr rest timer/enforcement before paddy is "Ready"

---

### GAP 7 — Stage 1C-B: T0 Pass Target is 73–74%, Not 73%
> **SOP says**: T0 pass with full water (Target: **73–74 %**) + Break piles + flipping + heap.  
> **Project has**: `handleAddWaterFinalMixing` checks for 73–74% (✅ correct in Final Merger). However, **Phase 1A T0 in TunnelManagement** does not validate the moisture output going into T0 is 73–74% from Final Mix. The T0 stage just shows `moisture: 73` as a hardcoded constant.
>
> **Fix needed**: Link Final Compost Batch moisture reading to the T0 turner stage input. T0 should reject start if Final Mix moisture is not in 73–74% range.

---

### GAP 8 — Phase 1B: T2 Moisture Target 73–75% — Not Enforced
> **SOP says**: T2 with water. Target moisture: **73–75%**.  
> **Project has**: T2 stage exists in TunnelManagement with `waterAddedLitres` but **no moisture validation gate**. User can complete T2 without entering any moisture reading.
>
> **Fix needed**: T2 stage must require a moisture reading input, and completion should be blocked unless moisture is between 73–75%.

---

### GAP 9 — Phase 1C Bunker Fill Heights (Reload 1 & 2) Are Not Validated
> **SOP says**:  
> - Phase 1C (Bunker Filling 1 after T2): **Ht 2.6–2.7m**  
> - Phase 1D-A (Reload 1): **Ht 2.5–2.6m**  
> - Phase 1D-B (Reload 2): **Ht 2.5–2.6m**  
> **Project has**: BunkerComposting "Reloads" tab has `reloadTemp` and `reloadMoisture` but **no fillHeight field at all** for Reload 1 and Reload 2.
>
> **Fix needed**: Add `fillHeight` fields to Reload 1 and Reload 2 forms with proper validation:
> - Phase 1C: 2.6–2.7m
> - Phase 1D-A: 2.5–2.6m
> - Phase 1D-B: 2.5–2.6m

---

### GAP 10 — Phase 1D-A Trigger: Temperature 73–74°C After 28–30 hrs
> **SOP says**: Phase 1D-A = **Reload trigger Temp 73–74°C + Duration 28–30 hrs**.  
> **Project has**: Reload 1 form has `reloadTemp` (a number input) but no time-duration enforcement. There is no check that temp has reached 73–74°C AND 28–30 hrs have elapsed before allowing Reload 1.
>
> **Fix needed**: Reload 1 must be gated by: `temp >= 73 AND temp <= 74 AND elapsed_hours >= 28`.

---

### GAP 11 — Phase 1D-B: Moisture Correction + Reload 2 Trigger
> **SOP says**: Phase 1D-B = Reload trigger Temp **72°C** + Duration 28–30 hrs + **moisture correction to 75%** + unload trigger Temp **70°C** + Duration **44 hrs** → then into tunnel.  
> **Project has**: Reload 2 form has basic temp/moisture inputs but **no enforcement of the 3-trigger chain**: temp=72°C gate, moisture=75% correction gate, final unload trigger at 70°C for 44hrs.
>
> **Fix needed**: Implement a 3-step gated progression for Phase 1D-B:
> 1. Start: Temp ≥ 72°C + 28–30 hrs elapsed
> 2. Moisture correction check: must reach 75%
> 3. Tunnel load trigger: Temp ≥ 70°C + 44 hrs elapsed

---

### GAP 12 — Phase 2A: Tunnel Preparation Checklist Not Enforced
> **SOP says**: After tunnel wash: 
> 1. Gliding net tight fix to total grid area  
> 2. Clean and dry probes + hang properly  
> 3. Remove and wash nets (no folds/dirt/stitch damage)  
> 4. Leave 6.0m of pulling net at winch side
>
> **Project has**: `status: "Preparation"` exists in TunnelState but the preparation checklist (4 items above) is **not tracked at all** — no checkboxes, no form, no validation.
>
> **Fix needed**: Add a Phase 2A Preparation Checklist with 4 mandatory checkboxes. Loading (Phase 2B) must be blocked until all 4 are checked.

---

### GAP 13 — Phase 2B: 44-Hour Loading Trigger Not Enforced
> **SOP says**: After 44 hrs of reloading, start load in to Tunnel (Ht **1.8–2.2 m**).  
> **Project has**: Tunnel shows a "Loading" status but there is **no 44-hr wait enforcement from Phase 1D-B reload timestamp**. Also, **tunnel fill height (1.8–2.2m) is not captured or validated**.
>
> **Fix needed**: 
> - Track reload completion timestamp from Phase 1D-B
> - Block tunnel loading until 44 hrs have elapsed
> - Add tunnel fill height field (validate 1.8–2.2m)

---

### GAP 14 — Phase 2C: Exact Stage Durations Not Enforced
> **SOP says** (Total = **146 hrs**):
> - Levelling & conditioning: **20 hrs**
> - Heating up: **14 hrs**
> - Pasteurization: **10 hrs**  
> - Cooling down 1: **14 hrs**
> - Conditioning 2: **88 hrs**
> - Cooling down 2: **15–20 hrs** (final)
>
> **Project has**: The 5 stage statuses exist (Conditioning, Heating, Pasteurization, Cooling, Finished) but **no per-stage duration tracking or enforcement**. User can click through stages without any timer validation.
>
> **Fix needed**: Each tunnel stage must record a `stageStartTime`. The next stage button should be blocked until the SOP-defined minimum hours have elapsed. Show a countdown per stage.

---

### GAP 15 — Phase 2C: Pasteurization Temperature Not Checked
> **SOP says**: Compost Temp (Release T1): **73–74°C**; Compost Temp (Release T2): **72°C**.  
> **Project has**: Tunnel has `compostTemp` field but **no enforcement that temperature hits pasteurization thresholds** before advancing stages.
>
> **Fix needed**: Add temperature gate checks:
> - Pasteurization start: requires temp ≥ 73°C
> - Conditioning 2 unlock: requires temp ≤ 72°C and held for defined period

---

### GAP 16 — Server Backend: Phase 0A Status Missing "Old Bagasse Prep"
> **Project has** in `types.ts`:  
> `status: "Draft" | "New Bagasse Selection" | "Mixing & Wetting" | "Heap Formation" | "Completed"`
>
> Step 1 (Old Bagasse Prep) is the **first real step** but there is **no "Old Bagasse Prep" status**. After Step 1 completes, the batch jumps straight to `"New Bagasse Selection"` — the intermediate state is invisible.
>
> **Fix needed**: Add `"Old Bagasse Prep"` to status enum and set it after batch is created (Draft → Old Bagasse Prep → New Bagasse Selection → ...).

---

### GAP 17 — Stage 1B: Conditioned Bagasse + CM Mix: Temperature Guard Missing
> **SOP says**: After hopper pass, Target: **Temperature < 45–50°C** (i.e., material must cool down before adding CM).  
> **Project has**: No temperature field or check anywhere in the conditioned bagasse + CM mixing step.
>
> **Fix needed**: Add a temperature input to Stage 1B (CM mix on conditioned bagasse). Block completion if temperature > 50°C.

---

### GAP 18 — Inventory: Gypsum, Ammonium Sulphate, Paddy Straw Not Tracked
> **SOP says**: Inputs include Gypsum/Minerals, Ammonium Sulphate (AS), Paddy Straw.  
> **Project has**: Inventory only tracks `oldBagasse`, `limeStorage`, and `waterSourceStatus`. **Gypsum, AS, and Paddy Straw inventory are not tracked**.
>
> **Fix needed**: Add inventory entries for:
> - `gypsumStorage` (quantity in kg)
> - `ammoniumSulphateStorage` (quantity in kg)
> - `paddyStrawStorage` (quantity in tons)
> - Deduct from these stocks whenever RawPreTreatment batches are created.

---

### GAP 19 — No EC Sensor / Temperature Sensor Integration
> **SOP references**: EC sensor, pH probe, moisture sensor, temperature sensor throughout all stages.  
> **Project has**: SensorManagement.tsx exists but appears to be a static display. Sensor readings in process forms (pH, EC, moisture, temp) are **manually entered numbers** — not pulled from SensorManagement.
>
> **Fix needed**: Link SensorManagement live readings to process form auto-fill. When a sensor reads pH in a bunker, it should auto-populate the pH field in the relevant batch step.

---

## Summary Table

| Gap # | Stage | Severity | Description |
|-------|-------|----------|-------------|
| 1 | Stage 0A | 🔴 High | Heap 8–12hr rest not enforced before Bunker filling |
| 2 | Stage 0A | 🟡 Medium | Old Bagasse 1.5hr post-wetting rest not tracked |
| 3 | Stage 0B | 🔴 High | Pre-fill 4 flippings not recorded or enforced |
| 4 | Stage 0C | 🔴 High | Reload fill height uses wrong value (2.6m vs 2.2–2.4m) |
| 5 | Stage 1B | 🔴 High | Conditioned Bagasse + CM intermediate step entirely missing |
| 6 | Stage 1C-A | 🔴 High | Paddy tilting cycle (Tilt 1 + Tilt 2 + drain + rest) not tracked |
| 7 | Phase 1A | 🟡 Medium | T0 moisture input not validated against Final Mix output |
| 8 | Phase 1B | 🟡 Medium | T2 moisture (73–75%) not enforced at completion |
| 9 | Phase 1C/1D | 🔴 High | Fill heights for Reload 1 & 2 not captured or validated |
| 10 | Phase 1D-A | 🔴 High | Reload 1 trigger (73–74°C, 28–30 hrs) not enforced |
| 11 | Phase 1D-B | 🔴 High | Reload 2 three-trigger chain not enforced |
| 12 | Phase 2A | 🟡 Medium | Tunnel preparation 4-item checklist not implemented |
| 13 | Phase 2B | 🔴 High | 44hr loading wait + fill height (1.8–2.2m) not enforced |
| 14 | Phase 2C | 🔴 High | Per-stage duration timers (146hr total) not enforced |
| 15 | Phase 2C | 🔴 High | Pasteurization temperature thresholds not gated |
| 16 | Backend | 🟡 Medium | "Old Bagasse Prep" status missing from Phase0ABatch |
| 17 | Stage 1B | 🟡 Medium | Temperature < 50°C gate missing for CM mix |
| 18 | Inventory | 🟡 Medium | Gypsum, AS, Paddy Straw not in inventory tracking |
| 19 | Sensors | 🟢 Low | Sensor readings not linked to process form auto-fill |

**Total: 19 gaps** — 11 High Priority, 7 Medium, 1 Low
