import { z } from "zod";

// ─── PHASE 0A SCHEMAS ─────────────────────────────────────────────────────────

export const Step1OldBagasseSchema = z.object({
  oldBagasseBatchId: z.string().min(1, "Select an Old Bagasse batch"),
  oldBagasseQuantityUsed: z.number().positive("Quantity must be greater than 0"),
  initialpH: z.number().min(0).max(14, "pH must be 0–14"),
  targetpH: z.number().min(0).max(14, "Target pH must be 0–14"),
  actualLimeAdded: z.number().min(0, "Lime cannot be negative"),
  supervisorApproved: z.boolean(),
  wettingStart: z.string().min(1, "Wetting start time required"),
  wettingEnd: z.string().min(1, "Wetting end time required"),
  waterAddedLitres: z.number().positive("Water added must be positive"),
  photosStep1: z.object({
    phMeter: z.string().min(1, "pH Meter photo required"),
    limeAddition: z.string().min(1, "Lime Addition photo required"),
    beforeWetting: z.string().min(1, "Before Wetting photo required"),
    afterWetting: z.string().min(1, "After Wetting photo required"),
  }),
});

export const Step2NewBagasseSchema = z.object({
  newBagasseReceiptId: z.string().min(1, "Select a material receipt"),
  newBagasseQuantityUsed: z.number().positive("Quantity must be greater than 0"),
});

export const Step3MixingSchema = z.object({
  mixingLoaderUsed: z.string().min(1, "Loader equipment required"),
  mixingOperator: z.string().min(1, "Operator name required"),
  mixingStart: z.string().min(1, "Mix start time required"),
  mixingEnd: z.string().min(1, "Mix end time required"),
  flippingCount: z.number().min(2, "Minimum 2 flippings required"),
  hopperWaterAddedLitres: z.number().positive("Hopper water amount required"),
  hopperStart: z.string().min(1, "Hopper start time required"),
  hopperEnd: z.string().min(1, "Hopper end time required"),
  moistureReading: z
    .number()
    .min(68, "Moisture must be ≥ 68%")
    .max(69, "Moisture must be ≤ 69% — re-wetting required if higher"),
  moisturePassed: z.boolean(),
  photosStep3: z.object({
    hopperPass: z.string().min(1, "Hopper Pass photo required"),
    hopperOutput: z.string().min(1, "Hopper Output photo required"),
    moistureMeter: z.string().min(1, "Moisture Meter photo required"),
  }),
});

export const Step4HeapFormationSchema = z.object({
  heapNumber: z.string().min(1, "Heap number required"),
  heapHeight: z
    .number()
    .positive()
    .max(1.5, "Heap height cannot exceed 1.5m per SOP aeration guidelines"),
  heapLocation: z.string().min(1, "Heap location required"),
  formationTime: z.string().min(1, "Formation time required"),
  photosStep4: z.object({
    frontView: z.string().min(1, "Front View photo required"),
    sideView: z.string().min(1, "Side View photo required"),
    completeHeap: z.string().min(1, "Complete Heap photo required"),
  }),
});

// ─── BUNKER SCHEMAS ───────────────────────────────────────────────────────────

// GAP 3: pre-fill flips enforced ≥ 4
export const Stage0BFillingSchema = z.object({
  selectedBatchId: z.string().min(1, "Select a completed heap batch"),
  selectedBunkerId: z.string().min(1, "Select an available bunker"),
  heapNumber: z.string().min(1, "Heap number required"),
  operator: z.string().min(1, "Operator name required"),
  loaderUsed: z.string().min(1, "Loader equipment required"),
  // GAP 3: exactly 4 pre-fill flippings
  preFillingFlipCount: z
    .number()
    .min(4, "Minimum 4 pre-filling flippings required per SOP"),
  // Height 2.6–2.7m for 1st bunker fill
  fillHeight: z
    .number()
    .min(2.6, "Fill height must be ≥ 2.6m")
    .max(2.7, "Fill height must be ≤ 2.7m"),
});

// GAP 4: Stage 0C fill height corrected to 2.2–2.4m
export const Stage0CReloadSchema = z.object({
  sourceBunkerId: z.string().min(1, "Select source bunker"),
  targetBunkerId: z.string().min(1, "Select target bunker"),
  moistureReading: z.number().min(0).max(100),
  waterAdded: z.number().min(0),
  mistStart: z.string().optional(),
  mistEnd: z.string().optional(),
  reloadStart: z.string().min(1, "Reload start time required"),
  reloadEnd: z.string().optional(),
  // GAP 4: CORRECTED height range (was 2.6–2.7, now 2.2–2.4)
  newBunkerFillHeight: z
    .number()
    .min(2.2, "Stage 0C reload fill height must be ≥ 2.2m")
    .max(2.4, "Stage 0C reload fill height must be ≤ 2.4m"),
});

// GAP 9: Reload 1 & 2 heights (2.5–2.6m)
export const Reload1Schema = z.object({
  sourceBunkerId: z.string().min(1, "Source bunker required"),
  targetBunkerId: z.string().min(1, "Target bunker required"),
  // GAP 10: temperature gate 73–74°C
  triggerTemperature: z
    .number()
    .min(73, "Reload 1 requires temperature ≥ 73°C")
    .max(74, "Reload 1 temperature must be ≤ 74°C"),
  // GAP 9: fill height 2.5–2.6m
  fillHeight: z
    .number()
    .min(2.5, "Reload 1 fill height must be ≥ 2.5m")
    .max(2.6, "Reload 1 fill height must be ≤ 2.6m"),
  operatorName: z.string().min(1, "Operator required"),
});

// GAP 9 + 11: Reload 2 with 3-step chain
export const Reload2Schema = z.object({
  sourceBunkerId: z.string().min(1, "Source bunker required"),
  targetBunkerId: z.string().min(1, "Target bunker required"),
  triggerTemperature: z
    .number()
    .min(72, "Reload 2 requires temperature ≥ 72°C"),
  moistureReading: z
    .number()
    .min(75, "Moisture must be corrected to 75% for Reload 2"),
  // GAP 9: fill height 2.5–2.6m
  fillHeight: z
    .number()
    .min(2.5, "Reload 2 fill height must be ≥ 2.5m")
    .max(2.6, "Reload 2 fill height must be ≤ 2.6m"),
  operatorName: z.string().min(1, "Operator required"),
});

// GAP 11: Tunnel load trigger (Phase 1D-B final step)
export const TunnelLoadTriggerSchema = z.object({
  bunkerId: z.string().min(1, "Bunker required"),
  tunnelId: z.string().min(1, "Tunnel required"),
  triggerTemperature: z
    .number()
    .min(70, "Tunnel load requires temp ≥ 70°C"),
  // 44hrs enforced by backend timestamp check
  fillHeight: z
    .number()
    .min(1.8, "Tunnel fill height must be ≥ 1.8m")
    .max(2.2, "Tunnel fill height must be ≤ 2.2m"),
  operatorName: z.string().min(1, "Operator required"),
});

// ─── STAGE 1B SCHEMA (GAP 5 + 17) ─────────────────────────────────────────────
export const Stage1BSchema = z.object({
  conditionedBagasseBatchId: z.string().min(1, "Select a conditioned bagasse batch (completed Stage 0D)"),
  chickenMixBatchId: z.string().min(1, "Select a Chicken Manure Mix batch"),
  loaderUsed: z.string().min(1, "Loader equipment required"),
  operatorName: z.string().min(1, "Operator name required"),
  mixStart: z.string().min(1, "Mix start time required"),
  mixEnd: z.string().min(1, "Mix end time required"),
  // SOP: exactly 2 flippings
  flipCount: z
    .number()
    .min(2, "Exactly 2 loader flippings required per SOP")
    .max(2, "Exactly 2 loader flippings required per SOP"),
  hopperStart: z.string().min(1, "Hopper pass start time required"),
  hopperEnd: z.string().min(1, "Hopper pass end time required"),
  // Quality gates
  moistureReading: z
    .number()
    .min(73, "Moisture must be ≥ 73% after hopper pass"),
  // GAP 17: Temperature must be < 50°C
  temperatureReading: z
    .number()
    .max(49.9, "Temperature must be < 50°C before completing Stage 1B. Allow material to cool."),
  photos: z.object({
    beforeMixing: z.string().min(1, "Before Mixing photo required"),
    afterMixing: z.string().min(1, "After Mixing photo required"),
    hopperOutput: z.string().min(1, "Hopper Output photo required"),
  }),
  remarks: z.string().optional(),
});

// ─── PADDY SCHEMAS (GAP 6) ─────────────────────────────────────────────────────

export const PaddyPreparationSchema = z.object({
  // Step 1
  baleCutDone: z.boolean().refine(v => v, "Bale cutting must be completed"),
  plasticRemoved: z.boolean().refine(v => v, "Plastic removal must be completed"),
  // Step 2: EC washing
  ecFinal: z
    .number()
    .max(1.49, "EC must be < 1.5 before proceeding (keep washing)"),
  // Step 3: Tilting 1 (2–3 hrs)
  tilt1DurationHrs: z
    .number()
    .min(2, "Tilting 1 must be at least 2 hours")
    .max(3, "Tilting 1 should not exceed 3 hours"),
  // Step 4: Drain + fresh water
  drainDone: z.boolean().refine(v => v, "Lagoon drain must be completed"),
  freshWaterAdded: z.boolean().refine(v => v, "Fresh water must be added"),
  // Step 5: Tilting 2 (1 hr)
  tilt2DurationHrs: z
    .number()
    .min(1, "Tilting 2 must be at least 1 hour"),
  // Step 6
  platformTransferDone: z.boolean().refine(v => v, "Platform transfer must be done"),
  loaderFlipCount: z
    .number()
    .min(2, "2 loader flippings required"),
  // Step 7
  pileFormationDone: z.boolean().refine(v => v, "Pile formation must be completed"),
  pileHeight: z
    .number()
    .max(1.5, "Pile height cannot exceed 1.5m"),
  // Step 9: pH
  phReading: z
    .number()
    .min(6.9, "pH must be 7.0 (apply pH correction if needed)")
    .max(7.1, "pH must be 7.0 (apply pH correction if needed)"),
});

// ─── TUNNEL SCHEMAS (GAPs 8, 12, 13, 14, 15) ──────────────────────────────────

// GAP 12: Phase 2A Preparation Checklist
export const TunnelPreparationSchema = z.object({
  tunnelWashed: z.boolean().refine(v => v, "Tunnel must be washed and dried"),
  glidingNetFixed: z.boolean().refine(v => v, "Gliding net must be tight-fixed to full grid area"),
  probesCleaned: z.boolean().refine(v => v, "Probes must be cleaned, dried, and hung properly"),
  netsInspected: z.boolean().refine(v => v, "Nets must be inspected (no folds, dirt, stitch damage)"),
  pullingNetLeft: z.boolean().refine(v => v, "6.0m pulling net must be left at winch side"),
});

// GAP 13: Tunnel loading — 44hr wait + fill height
export const TunnelLoadingSchema = z.object({
  tunnelId: z.string().min(1, "Select a tunnel"),
  fillHeight: z
    .number()
    .min(1.8, "Tunnel fill height must be ≥ 1.8m")
    .max(2.2, "Tunnel fill height must be ≤ 2.2m"),
  operatorName: z.string().min(1, "Operator required"),
  // Timestamp validated server-side (44hrs from reload completion)
});

// GAP 8: T2 Moisture validation
export const T2MoistureSchema = z.object({
  moistureReading: z
    .number()
    .min(73, "T2 moisture must be ≥ 73% — add water if needed")
    .max(75, "T2 moisture must be ≤ 75%"),
  waterAddedLitres: z.number().min(0),
  operatorName: z.string().min(1, "Operator required"),
});

// GAP 15: Pasteurization temperature gate
export const PasteurizationSchema = z.object({
  tunnelId: z.string().min(1, "Tunnel required"),
  compostTemp: z
    .number()
    .min(73, "Pasteurization requires compost temperature ≥ 73°C")
    .max(74, "Temperature should not exceed 74°C during pasteurization"),
  notes: z.string().optional(),
});

// GAP 15: Conditioning 2 unlock — temp must drop to ≤ 72°C
export const Conditioning2Schema = z.object({
  tunnelId: z.string().min(1, "Tunnel required"),
  compostTemp: z
    .number()
    .max(72, "Conditioning 2 requires compost temp to cool to ≤ 72°C"),
  notes: z.string().optional(),
});

// ─── INVENTORY SCHEMAS (GAP 18) ────────────────────────────────────────────────

export const InventoryIntakeSchema = z.object({
  itemType: z.enum(["gypsum", "ammoniumSulphate", "paddyStraw", "lime", "oldBagasse"]),
  quantity: z.number().positive("Quantity must be positive"),
  unit: z.string().min(1, "Unit required"),
  supplier: z.string().min(1, "Supplier name required"),
  vehicleNumber: z.string().optional(),
  date: z.string().min(1, "Date required"),
  challanNumber: z.string().optional(),
  remarks: z.string().optional(),
});

// Type exports
export type Step1OldBagasseForm = z.infer<typeof Step1OldBagasseSchema>;
export type Step3MixingForm = z.infer<typeof Step3MixingSchema>;
export type Step4HeapFormationForm = z.infer<typeof Step4HeapFormationSchema>;
export type Stage0BFillingForm = z.infer<typeof Stage0BFillingSchema>;
export type Stage0CReloadForm = z.infer<typeof Stage0CReloadSchema>;
export type Reload1Form = z.infer<typeof Reload1Schema>;
export type Reload2Form = z.infer<typeof Reload2Schema>;
export type Stage1BForm = z.infer<typeof Stage1BSchema>;
export type PaddyPreparationForm = z.infer<typeof PaddyPreparationSchema>;
export type TunnelPreparationForm = z.infer<typeof TunnelPreparationSchema>;
export type TunnelLoadingForm = z.infer<typeof TunnelLoadingSchema>;
export type T2MoistureForm = z.infer<typeof T2MoistureSchema>;
export type InventoryIntakeForm = z.infer<typeof InventoryIntakeSchema>;
