// Extended TypeScript types for MushroomOS Enterprise MES
// All new types preserve backward compatibility with existing types.ts

export interface User {
  id: string;
  username: string;
  name: string;
  role: "Admin" | "Supervisor" | "Operator" | "Manager" | "QA" | "Maintenance";
  email: string;
  department: string;
  status: "Active" | "Inactive";
}

export interface Vehicle {
  id: string;
  vehicleNumber: string;
  vehicleType: string;
  driverName: string;
  driverMobile?: string;
  supplierName: string;
  materialType: string;
  arrivalDate: string;
  arrivalTime: string;
  gateEntryTime?: string;
  status: "Entered" | "Unloading" | "Weighed" | "Departed";
}

export interface MaterialReceipt {
  id: string;
  receiptId: string;
  date: string;
  time: string;
  vehicleNumber: string;
  vehicleType: string;
  driverName: string;
  driverMobile?: string;
  supplierName: string;
  materialType: string;
  quantityReceived: number;
  unit: string;
  weighbridgeWeight: number;
  challanNumber?: string;
  remarks?: string;
  unloadingStart: string;
  unloadingEnd: string;
  operatorName: string;
  loaderUsed: string;
  storageLocation: string;
  photos: {
    truckSheet: string;
    sensor: string;
    height: string;
  };
  status: "Available for Phase 0A" | "Partially Consumed" | "Fully Consumed";
  remainingQuantity: number;
}

// ─── PHASE 0A BATCH (Extended with GAP 1, 2, 16 fields) ───────────────────────
export interface Phase0ABatch {
  id: string;
  batchNumber: string;
  // GAP 16: Added "Old Bagasse Prep" as a proper status
  status:
    | "Draft"
    | "Old Bagasse Prep"
    | "New Bagasse Selection"
    | "Mixing & Wetting"
    | "Heap Formation"
    | "Completed";
  createdAt: string;
  updatedAt: string;
  operatorName: string;

  // Step 1: Old Bagasse Prep
  oldBagasseBatchId?: string;
  oldBagasseQuantityUsed?: number;
  initialpH?: number;
  targetpH?: number;
  recommendedLime?: number;
  actualLimeAdded?: number;
  supervisorApproved?: boolean;
  wettingStart?: string;
  wettingEnd?: string;
  waterAddedLitres?: number;
  // GAP 2: 1.5hr post-wetting rest enforcement
  wettingRestEndTime?: string; // ISO timestamp: wettingEnd + 1.5hrs
  photosStep1?: {
    phMeter: string;
    limeAddition: string;
    beforeWetting: string;
    afterWetting: string;
  };
  step1CompletedAt?: string;

  // Step 2: New Bagasse Selection
  newBagasseReceiptId?: string;
  newBagasseQuantityUsed?: number;
  step2CompletedAt?: string;

  // Step 3: Mixing & Wetting
  mixingLoaderUsed?: string;
  mixingOperator?: string;
  mixingStart?: string;
  mixingEnd?: string;
  flippingCount?: number;
  hopperWaterAddedLitres?: number;
  hopperStart?: string;
  hopperEnd?: string;
  moistureReading?: number;
  moisturePassed?: boolean;
  photosStep3?: {
    hopperPass: string;
    hopperOutput: string;
    moistureMeter: string;
  };
  step3CompletedAt?: string;

  // Step 4: Heap Formation
  heapNumber?: string;
  heapHeight?: number;
  heapLocation?: string;
  formationTime?: string;
  // GAP 1: Track heap formation timestamp for 8hr rest enforcement
  heapFormationTime?: string; // ISO timestamp when heap was formed
  photosStep4?: {
    frontView: string;
    sideView: string;
    completeHeap: string;
  };
  step4CompletedAt?: string;
}

// ─── STAGE 1B BATCH (GAP 5: New Module) ──────────────────────────────────────
export interface Stage1BBatch {
  id: string;
  batchNumber: string;
  // Links to upstream batches
  conditionedBagasseBatchId: string; // Completed Stage 0D bunker batch
  chickenMixBatchId: string; // Completed Chicken Manure batch from RawPreTreatment
  // Equipment
  loaderUsed: string;
  operatorName: string;
  // Mixing
  mixStart: string;
  mixEnd: string;
  flipCount: number; // Must = 2 (SOP requirement)
  // Hopper Pass
  hopperStart: string;
  hopperEnd: string;
  // Quality Checks
  moistureReading: number; // Target: ≥ 73%
  temperatureReading: number; // GAP 17: Must be < 50°C
  moisturePassed: boolean;
  temperaturePassed: boolean; // true if < 50
  // Photos
  photos: {
    beforeMixing: string;
    afterMixing: string;
    hopperOutput: string;
  };
  status: "Draft" | "Mixing" | "Hopper Pass" | "Quality Check" | "Completed";
  createdAt: string;
  updatedAt: string;
  supervisorName?: string;
  remarks?: string;
}

// ─── PADDY BATCH (GAP 6: Full tilting cycle) ─────────────────────────────────
export interface PaddyBatch {
  id: string;
  batchNumber: string;
  // Step 1: Preparation
  baleCutDone: boolean;
  plasticRemoved: boolean;
  // Step 2: Lagoon Wash (EC loop)
  lagoonWashDone: boolean;
  ecReadings: number[]; // Array of successive EC readings
  ecFinal: number; // Must be < 1.5
  ecPassed: boolean;
  // Step 3: Tilting 1
  tilt1StartTime?: string;
  tilt1EndTime?: string;
  tilt1DurationHrs: number; // Must be 2–3 hrs
  tilt1Done: boolean;
  // Step 4: Drain + Fresh Water
  drainDone: boolean;
  freshWaterAdded: boolean;
  // Step 5: Tilting 2
  tilt2StartTime?: string;
  tilt2EndTime?: string;
  tilt2DurationHrs: number; // Must be 1 hr
  tilt2Done: boolean;
  // Step 6: Platform Transfer + Flippings
  platformTransferDone: boolean;
  loaderFlipCount: number; // Must = 2
  // Step 7: Pile Formation
  pileFormationDone: boolean;
  pileHeight: number; // Must be ≤ 1.5m
  // Step 8: pH Check
  phReading: number; // Must = 7.0
  phPassed: boolean;
  // Step 9: Rest Timer (2–3 hrs)
  restStartTime?: string;
  restEndTime?: string; // restStartTime + 2hrs minimum
  // Final status
  status: "Preparation" | "EC Washing" | "Tilt 1" | "Drain & Refill" | "Tilt 2" | "Platform & Flip" | "Resting" | "Ready";
  createdAt: string;
  updatedAt: string;
}

// ─── TUNNEL STAGE TIMING (GAP 14: Per-stage timers) ─────────────────────────
export interface TunnelStageTiming {
  id: string;
  tunnelId: string;
  batchNumber: string;
  stage: "Conditioning" | "Heating" | "Pasteurization" | "Cooling 1" | "Conditioning 2" | "Cooling 2";
  requiredHours: number;
  stageStartedAt: string; // ISO timestamp
  stageCompletedAt?: string; // ISO timestamp
  temperatureAtCompletion?: number;
  notes?: string;
}

// Required hours per tunnel stage (SOP)
export const TUNNEL_STAGE_HOURS: Record<string, { min: number; max?: number }> = {
  "Conditioning":   { min: 20 },
  "Heating":        { min: 14 },
  "Pasteurization": { min: 10 },
  "Cooling 1":      { min: 14 },
  "Conditioning 2": { min: 88 },
  "Cooling 2":      { min: 15, max: 20 },
};

// ─── INVENTORY (GAP 18: Extended) ─────────────────────────────────────────────
export interface InventoryItem {
  id: string;
  name: string;
  location: string;
  qty: number;
  unit: string;
  pH: number;
}

export interface InventoryStatus {
  oldBagasse: InventoryItem[];
  limeStorage: { qty: number; unit: string };
  waterSourceStatus: string;
  // GAP 18: New inventory items
  gypsumStorage: { qty: number; unit: string; reorderLevel: number };
  ammoniumSulphateStorage: { qty: number; unit: string; reorderLevel: number };
  paddyStrawStorage: { qty: number; unit: string; reorderLevel: number };
}

// ─── AUDIT LOG ─────────────────────────────────────────────────────────────────
export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  role: string;
  action: string;
  module: string;
  details: string;
  ipAddress?: string;
  // Extended audit fields
  previousValue?: string;
  newValue?: string;
  gpsLocation?: string;
  deviceInfo?: string;
  photoUrl?: string;
}

// ─── DASHBOARD METRICS ─────────────────────────────────────────────────────────
export interface DashboardMetrics {
  todaysTrucks: number;
  receivedTodayTons: number;
  activeBatches: number;
  completedBatches: number;
  pendingMoistureCheck: number;
  restingCount: number;
}

// ─── NOTIFICATION (Notification Engine) ───────────────────────────────────────
export type NotificationType = "INFO" | "WARNING" | "ALERT" | "SUCCESS" | "APPROVAL_REQUIRED";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  module: string;
  batchId?: string;
  createdAt: string;
  readAt?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// ─── SENSOR READING (GAP 19) ───────────────────────────────────────────────────
export type SensorType = "temperature" | "moisture" | "pH" | "EC";

export interface SensorReading {
  id: string;
  sensorId: string;
  sensorName: string;
  type: SensorType;
  value: number;
  unit: string;
  location: string;
  timestamp: string;
  isOnline: boolean;
  thresholdMin?: number;
  thresholdMax?: number;
  isOutOfRange?: boolean;
}

// ─── SOP GATE ──────────────────────────────────────────────────────────────────
export interface SOPGate {
  isLocked: boolean;
  reason: string;
  unlocksAt?: string; // ISO timestamp
  requiresApproval?: boolean;
}

// ─── BUNKER RELOAD EXTENDED ────────────────────────────────────────────────────
export interface BunkerReloadData {
  reloadNumber: 1 | 2;
  sourceBunkerId: string;
  targetBunkerId: string;
  triggerTemperature: number;
  elapsedHours: number;
  fillHeight: number; // GAP 9: 2.5–2.6m for both reloads
  moistureReading?: number; // GAP 11: Required for Reload 2
  operatorName: string;
  reloadStartTime: string;
  reloadEndTime?: string;
}
