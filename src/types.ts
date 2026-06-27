export interface User {
  id: string;
  username: string;
  name: string;
  role: "Admin" | "Supervisor" | "Operator" | "Manager";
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

export interface Phase0ABatch {
  id: string;
  batchNumber: string;
  status: "Draft" | "New Bagasse Selection" | "Mixing & Wetting" | "Heap Formation" | "Completed";
  createdAt: string;
  updatedAt: string;
  operatorName: string;
  
  // Step 1: Old Bagasse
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
  photosStep4?: {
    frontView: string;
    sideView: string;
    completeHeap: string;
  };
  step4CompletedAt?: string;
}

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
}

export interface InventoryStatus {
  oldBagasse: Array<{
    id: string;
    name: string;
    location: string;
    qty: number;
    unit: string;
    pH: number;
  }>;
  limeStorage: {
    qty: number;
    unit: string;
  };
  waterSourceStatus: string;
}

export interface DashboardMetrics {
  todaysTrucks: number;
  receivedTodayTons: number;
  activeBatches: number;
  completedBatches: number;
  pendingMoistureCheck: number;
  restingCount: number;
}
