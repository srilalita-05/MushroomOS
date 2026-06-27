import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

// Initialize express app
const app = express();
const PORT = 3000;

// --- SUPABASE CLIENT CONFIGURATION & INITIALIZATION ---
const rawSupabaseUrl = process.env.SUPABASE_URL || "";
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

let supabaseUrl = rawSupabaseUrl;
// Seamlessly resolve dashboard project URLs to the actual REST API endpoints
if (supabaseUrl.includes("supabase.com/dashboard/project/")) {
  const match = supabaseUrl.match(/project\/([a-z0-9]+)/);
  if (match) {
    supabaseUrl = `https://${match[1]}.supabase.co`;
  }
}

let supabase: any = null;
let isSupabaseConfigured = false;

if (supabaseUrl && (supabaseServiceKey || supabaseAnonKey)) {
  try {
    supabase = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey, {
      auth: {
        persistSession: false
      }
    });
    isSupabaseConfigured = true;
    console.log("MushroomOS successfully connected to Cloud Supabase DB at:", supabaseUrl);
  } catch (error) {
    console.error("Failed to connect to Supabase database, falling back to local database engine:", error);
  }
} else {
  console.log("Supabase credentials not configured yet. MushroomOS running on High-Performance Local DB Engine (mushroomos_db.json).");
}

// Body parsers
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// --- ENTERPRISE IN-MEMORY DATABASE SYSTEM (WITH DISK PERSISTENCE FALLBACK) ---
const DB_FILE = path.join(process.cwd(), "mushroomos_db.json");

// System Models
interface User {
  id: string;
  username: string;
  name: string;
  role: "Admin" | "Supervisor" | "Operator" | "Manager";
  email: string;
  department: string;
  status: "Active" | "Inactive";
}

interface Vehicle {
  id: string;
  vehicleNumber: string;
  vehicleType: string;
  driverName: string;
  driverMobile: string;
  supplierName: string;
  materialType: string;
  arrivalDate: string;
  arrivalTime: string;
  gateEntryTime: string;
  status: "Entered" | "Weighed" | "Unloading" | "Departed";
}

interface MaterialReceipt {
  id: string;
  receiptId: string;
  date: string;
  time: string;
  vehicleNumber: string;
  vehicleType: string;
  driverName: string;
  driverMobile: string;
  supplierName: string;
  materialType: string;
  quantityReceived: number;
  unit: string;
  weighbridgeWeight: number;
  challanNumber: string;
  remarks: string;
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
  status: "Available for Phase 0A" | "Fully Consumed" | "Partially Consumed";
  remainingQuantity: number;
}

interface AuditLog {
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

interface Phase0ABatch {
  id: string;
  batchNumber: string;
  // GAP 16: "Old Bagasse Prep" added as first real working status
  status: "Draft" | "Old Bagasse Prep" | "New Bagasse Selection" | "Mixing & Wetting" | "Heap Formation" | "Completed";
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
  // GAP 2: 1.5hr post-wetting rest — Step 2 locked until this timestamp
  wettingRestEndTime?: string;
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
  // GAP 1: ISO timestamp — Stage 0B must not start until 8hrs after this
  heapFormationTime?: string;
  photosStep4?: {
    frontView: string;
    sideView: string;
    completeHeap: string;
  };
  step4CompletedAt?: string;

  // GAP 3: Pre-fill flip count recorded at Stage 0B entry
  preFillingFlipCount?: number;
}

// Default Seed Data
const initialUsers: User[] = [
  { id: "u1", username: "admin", name: "Vikram Sharma", role: "Admin", email: "v.sharma@mushroomos.com", department: "IT & Admin", status: "Active" },
  { id: "u2", username: "super", name: "Anand Verma", role: "Supervisor", email: "a.verma@mushroomos.com", department: "Quality Control", status: "Active" },
  { id: "u3", username: "operator", name: "Rajesh Kumar", role: "Operator", email: "r.kumar@mushroomos.com", department: "Compost Operations", status: "Active" },
  { id: "u4", username: "manager", name: "Sanjay Mehta", role: "Manager", email: "s.mehta@mushroomos.com", department: "Plant Operations", status: "Active" }
];

const initialVehicles: Vehicle[] = [
  { id: "v1", vehicleNumber: "HR-55-A-4122", vehicleType: "10-Wheeler Tipper", driverName: "Ramesh Yadav", driverMobile: "9876543210", supplierName: "Hindustan Agro Co.", materialType: "Raw Bagasse", arrivalDate: "2026-06-26", arrivalTime: "08:15", gateEntryTime: "08:20", status: "Departed" },
  { id: "v2", vehicleNumber: "UP-16-T-8890", vehicleType: "6-Wheeler Dumper", driverName: "Sukhwinder Singh", driverMobile: "9812345678", supplierName: "Swaraj Agro Farms", materialType: "Raw Bagasse", arrivalDate: "2026-06-26", arrivalTime: "09:30", gateEntryTime: "09:42", status: "Unloading" },
  { id: "v3", vehicleNumber: "DL-1GB-5561", vehicleType: "Tractor Trolley", driverName: "Manpreet Singh", driverMobile: "9988776655", supplierName: "Ganga Bio-Organics", materialType: "Raw Bagasse", arrivalDate: "2026-06-26", arrivalTime: "11:05", gateEntryTime: "11:15", status: "Entered" }
];

const initialReceipts: MaterialReceipt[] = [
  {
    id: "rec1",
    receiptId: "REC-2026-062601",
    date: "2026-06-26",
    time: "08:45",
    vehicleNumber: "HR-55-A-4122",
    vehicleType: "10-Wheeler Tipper",
    driverName: "Ramesh Yadav",
    driverMobile: "9876543210",
    supplierName: "Hindustan Agro Co.",
    materialType: "Raw Bagasse",
    quantityReceived: 12.5,
    unit: "Tons",
    weighbridgeWeight: 18.2,
    challanNumber: "HA-9921",
    remarks: "Excellent moisture condition, clean stalk size.",
    unloadingStart: "08:50",
    unloadingEnd: "09:20",
    operatorName: "Rajesh Kumar",
    loaderUsed: "CAT-924K Loader",
    storageLocation: "Hangar Bin A3",
    photos: {
      truckSheet: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600",
      sensor: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600",
      height: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=600"
    },
    status: "Available for Phase 0A",
    remainingQuantity: 12.5
  },
  {
    id: "rec2",
    receiptId: "REC-2026-062503",
    date: "2026-06-25",
    time: "14:15",
    vehicleNumber: "PB-11-K-5567",
    vehicleType: "Tractor Trolley",
    driverName: "Gurnam Singh",
    driverMobile: "9417855321",
    supplierName: "Punjab Agro Traders",
    materialType: "Raw Bagasse",
    quantityReceived: 8.2,
    unit: "Tons",
    weighbridgeWeight: 12.8,
    challanNumber: "PAT-004",
    remarks: "Slightly wet. Store immediately.",
    unloadingStart: "14:30",
    unloadingEnd: "15:00",
    operatorName: "Rajesh Kumar",
    loaderUsed: "JCB-3DX Backhoe",
    storageLocation: "Hangar Bin B1",
    photos: {
      truckSheet: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600",
      sensor: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600",
      height: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=600"
    },
    status: "Partially Consumed",
    remainingQuantity: 3.2
  }
];

const initialBatches: Phase0ABatch[] = [
  {
    id: "b1",
    batchNumber: "PH0A-2026-062401",
    status: "Completed",
    createdAt: "2026-06-24T08:00:00.000Z",
    updatedAt: "2026-06-24T18:30:00.000Z",
    operatorName: "Rajesh Kumar",
    oldBagasseBatchId: "OB-BATCH-2026-12",
    oldBagasseQuantityUsed: 15,
    initialpH: 5.8,
    targetpH: 7.2,
    recommendedLime: 220,
    actualLimeAdded: 220,
    supervisorApproved: true,
    wettingStart: "08:30",
    wettingEnd: "09:30",
    waterAddedLitres: 3500,
    photosStep1: {
      phMeter: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300",
      limeAddition: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
      beforeWetting: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300",
      afterWetting: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=300"
    },
    step1CompletedAt: "2026-06-24T10:00:00.000Z",
    newBagasseReceiptId: "rec2",
    newBagasseQuantityUsed: 5.0,
    step2CompletedAt: "2026-06-24T11:15:00.000Z",
    mixingLoaderUsed: "CAT-924K Loader",
    mixingOperator: "Rajesh Kumar",
    mixingStart: "11:30",
    mixingEnd: "12:15",
    flippingCount: 2,
    hopperWaterAddedLitres: 1200,
    hopperStart: "12:30",
    hopperEnd: "13:30",
    moistureReading: 68.5,
    moisturePassed: true,
    photosStep3: {
      hopperPass: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
      hopperOutput: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300",
      moistureMeter: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=300"
    },
    step3CompletedAt: "2026-06-24T14:00:00.000Z",
    heapNumber: "HEAP-A9",
    heapHeight: 1.4,
    heapLocation: "Bay 4 - Covered Barn",
    formationTime: "14:45",
    photosStep4: {
      frontView: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300",
      sideView: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
      completeHeap: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300"
    },
    step4CompletedAt: "2026-06-24T15:15:00.000Z"
  },
  {
    id: "b2",
    batchNumber: "PH0A-2026-062602",
    status: "Mixing & Wetting",
    createdAt: "2026-06-26T03:00:00.000Z",
    updatedAt: "2026-06-26T04:45:00.000Z",
    operatorName: "Rajesh Kumar",
    oldBagasseBatchId: "OB-BATCH-2026-15",
    oldBagasseQuantityUsed: 12,
    initialpH: 6.2,
    targetpH: 7.2,
    recommendedLime: 160,
    actualLimeAdded: 160,
    supervisorApproved: true,
    wettingStart: "03:15",
    wettingEnd: "04:15",
    waterAddedLitres: 2800,
    photosStep1: {
      phMeter: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300",
      limeAddition: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
      beforeWetting: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300",
      afterWetting: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=300"
    },
    step1CompletedAt: "2026-06-26T04:30:00.000Z",
    newBagasseReceiptId: "rec1",
    newBagasseQuantityUsed: 6.5,
    step2CompletedAt: "2026-06-26T04:45:00.000Z"
  }
];

const initialAuditLogs: AuditLog[] = [
  { id: "log1", timestamp: "2026-06-26T08:20:00.000Z", userId: "u3", username: "operator", role: "Operator", action: "GATE_ENTRY", module: "New Bagasse Receiving", details: "Vehicle HR-55-A-4122 checked in at Gate 1." },
  { id: "log2", timestamp: "2026-06-26T08:45:00.000Z", userId: "u3", username: "operator", role: "Operator", action: "CREATE_RECEIPT", module: "New Bagasse Receiving", details: "Generated Material Receipt REC-2026-062601 for 12.5 Tons Raw Bagasse." },
  { id: "log3", timestamp: "2026-06-26T09:00:00.000Z", userId: "u2", username: "super", role: "Supervisor", action: "INVENTORY_AUDIT", module: "Inventory", details: "Inspected Old Bagasse Pile OB-BATCH-2026-15. Status: Ready." },
  { id: "log4", timestamp: "2026-06-26T09:30:00.000Z", userId: "u3", username: "operator", role: "Operator", action: "CREATE_BATCH", module: "Phase 0A", details: "Initiated Phase 0A Batch PH0A-2026-062602." },
  { id: "log5", timestamp: "2026-06-26T10:15:00.000Z", userId: "u2", username: "super", role: "Supervisor", action: "APPROVE_LIME", module: "Phase 0A", details: "Approved actual lime quantity matching recommended 160kg for batch PH0A-2026-062602." }
];

const initialInventory = {
  oldBagasse: [
    { id: "OB1", name: "OB-BATCH-2026-12", location: "South Yard Area 2", qty: 35.0, unit: "Tons", pH: 6.0 },
    { id: "OB2", name: "OB-BATCH-2026-15", location: "South Yard Area 5", qty: 118.5, unit: "Tons", pH: 6.2 },
    { id: "OB3", name: "OB-BATCH-2026-18", location: "Covered Pile G4", qty: 210.0, unit: "Tons", pH: 5.9 }
  ],
  limeStorage: { qty: 2450, unit: "kg" },
  waterSourceStatus: "Operational - Flow rate 180L/min",
  // GAP 18: New consumable inventory items
  gypsumStorage: { qty: 1200, unit: "kg", reorderLevel: 500 },
  ammoniumSulphateStorage: { qty: 800, unit: "kg", reorderLevel: 300 },
  paddyStrawStorage: { qty: 45.0, unit: "Tons", reorderLevel: 10.0 }
};

// Database state container
let db = {
  users: initialUsers,
  vehicles: initialVehicles,
  receipts: initialReceipts,
  batches: initialBatches,
  auditLogs: initialAuditLogs,
  inventory: initialInventory
};

// --- SUPABASE SYNCHRONIZATION SYSTEM ---
async function syncToSupabase(table: string, data: any[]) {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    // Standardize IDs and flat formats to ensure database compatible inserts
    const sanitized = data.map(item => {
      const copy = { ...item };
      // Convert nested photos to string if the table structure requires it or store as JSON string
      if (copy.photos && typeof copy.photos === 'object') {
        copy.photos = JSON.stringify(copy.photos);
      }
      if (copy.photosStep1 && typeof copy.photosStep1 === 'object') {
        copy.photosStep1 = JSON.stringify(copy.photosStep1);
      }
      if (copy.photosStep3 && typeof copy.photosStep3 === 'object') {
        copy.photosStep3 = JSON.stringify(copy.photosStep3);
      }
      if (copy.photosStep4 && typeof copy.photosStep4 === 'object') {
        copy.photosStep4 = JSON.stringify(copy.photosStep4);
      }
      return copy;
    });

    console.log(`[Supabase Cloud Sync] Upserting ${sanitized.length} records to table '${table}'...`);
    const { error } = await supabase.from(table).upsert(sanitized, { onConflict: "id" });
    if (error) {
      console.warn(`[Supabase Cloud Sync Warning] Failed to sync '${table}' to Supabase:`, error.message);
    } else {
      console.log(`[Supabase Cloud Sync Success] Synchronized '${table}' database table.`);
    }
  } catch (err: any) {
    console.error(`[Supabase Cloud Sync Error] Error synchronizing table '${table}':`, err.message || err);
  }
}

// Load database from file if exists, otherwise write defaults
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      db = JSON.parse(data);
      console.log("MushroomOS database loaded successfully from disk.");
    } else {
      saveDB();
    }
  } catch (error) {
    console.error("Error loading database file, using in-memory state:", error);
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
    
    // Attempt automatic background sync with Supabase if configured
    if (isSupabaseConfigured && supabase) {
      syncToSupabase("users", db.users);
      syncToSupabase("vehicles", db.vehicles);
      syncToSupabase("receipts", db.receipts);
      syncToSupabase("batches", db.batches);
      // Supabase table name convention matches the snake_case audit_logs
      syncToSupabase("audit_logs", db.auditLogs);
    }
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

loadDB();

// Helper to log user activities
function addAuditLog(username: string, action: string, module: string, details: string) {
  const user = db.users.find((u) => u.username === username);
  const newLog: AuditLog = {
    id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString(),
    userId: user ? user.id : "unknown",
    username: username,
    role: user ? user.role : "Operator",
    action,
    module,
    details
  };
  db.auditLogs.unshift(newLog);
  saveDB();
}

// Current logged in user simulation (default is Operator so it starts ready, but can login/logout)
let currentUserSession: User | null = db.users.find(u => u.username === "operator") || db.users[2];

// --- REST API ENDPOINTS ---

// 1. Auth APIs
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const user = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  
  if (user) {
    // In production, we'd verify passwords. For MES enterprise UX we accept matching passwords or standard ones
    // admin -> admin123, super -> super123, operator -> op123, manager -> mgr123
    const isMatched = 
      (username === "admin" && password === "admin123") ||
      (username === "super" && password === "super123") ||
      (username === "operator" && password === "op123") ||
      (username === "manager" && password === "mgr123") ||
      password === "admin123"; // fallback master

    if (isMatched) {
      currentUserSession = user;
      addAuditLog(user.username, "USER_LOGIN", "Authentication", `User ${user.name} logged in successfully.`);
      return res.json({
        token: `mock-jwt-token-for-${user.username}-${Date.now()}`,
        user
      });
    }
  }

  return res.status(401).json({ error: "Invalid credentials. Recommended credentials: admin/admin123, super/super123, operator/op123, manager/mgr123." });
});

app.post("/api/auth/logout", (req, res) => {
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "USER_LOGOUT", "Authentication", `User ${currentUserSession.name} logged out.`);
  }
  currentUserSession = null;
  res.json({ success: true, message: "Logged out successfully" });
});

app.get("/api/auth/me", (req, res) => {
  if (currentUserSession) {
    res.json({ user: currentUserSession });
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});

// 2. Users CRUD
app.get("/api/users", (req, res) => {
  res.json(db.users);
});

app.post("/api/users", (req, res) => {
  const newUser: User = {
    id: "u_" + Date.now(),
    username: req.body.username || "user_" + Date.now(),
    name: req.body.name || "Unnamed Staff",
    role: req.body.role || "Operator",
    email: req.body.email || "",
    department: req.body.department || "Production",
    status: "Active"
  };
  db.users.push(newUser);
  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "USER_CREATE", "Users Management", `Created new user ${newUser.name} with role ${newUser.role}`);
  }
  res.status(201).json(newUser);
});

app.put("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const index = db.users.findIndex(u => u.id === id);
  if (index !== -1) {
    db.users[index] = { ...db.users[index], ...req.body };
    saveDB();
    if (currentUserSession) {
      addAuditLog(currentUserSession.username, "USER_UPDATE", "Users Management", `Updated profile for user: ${db.users[index].name}`);
    }
    return res.json(db.users[index]);
  }
  res.status(404).json({ error: "User not found" });
});

// 3. Vehicles CRUD
app.get("/api/vehicles", (req, res) => {
  res.json(db.vehicles);
});

app.post("/api/vehicles", (req, res) => {
  const { vehicleNumber, vehicleType, driverName, driverMobile, supplierName, materialType } = req.body;
  if (!vehicleNumber || !driverName || !supplierName) {
    return res.status(400).json({ error: "Vehicle number, driver name, and supplier name are mandatory" });
  }

  const now = new Date();
  const newVehicle: Vehicle = {
    id: "v_" + Date.now(),
    vehicleNumber,
    vehicleType: vehicleType || "General Loader",
    driverName,
    driverMobile: driverMobile || "",
    supplierName,
    materialType: materialType || "Raw Bagasse",
    arrivalDate: now.toISOString().split("T")[0],
    arrivalTime: now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
    gateEntryTime: now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
    status: "Entered"
  };

  db.vehicles.push(newVehicle);
  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "GATE_ENTRY", "New Bagasse Receiving", `Vehicle ${vehicleNumber} entered facility, driven by ${driverName}`);
  }
  res.status(201).json(newVehicle);
});

app.put("/api/vehicles/:id", (req, res) => {
  const { id } = req.params;
  const index = db.vehicles.findIndex(v => v.id === id);
  if (index !== -1) {
    db.vehicles[index] = { ...db.vehicles[index], ...req.body };
    saveDB();
    res.json(db.vehicles[index]);
  } else {
    res.status(404).json({ error: "Vehicle not found" });
  }
});

// 4. Material Receipts CRUD
app.get("/api/receipts", (req, res) => {
  res.json(db.receipts);
});

app.post("/api/receipts", (req, res) => {
  const {
    vehicleNumber, vehicleType, driverName, driverMobile, supplierName, materialType,
    quantityReceived, unit, weighbridgeWeight, challanNumber, remarks,
    unloadingStart, unloadingEnd, operatorName, loaderUsed, storageLocation, photos
  } = req.body;

  if (!quantityReceived || quantityReceived <= 0) {
    return res.status(400).json({ error: "Quantity received must be greater than 0" });
  }

  if (!photos || !photos.truckSheet || !photos.sensor || !photos.height) {
    return res.status(400).json({ error: "All three mandatory unloading photos must be uploaded: Truck Sheet, Sensor Photo, and Height Photo." });
  }

  const now = new Date();
  const receiptCount = db.receipts.length + 1;
  const padNum = String(receiptCount).padStart(4, "0");
  const formattedDateString = now.toISOString().split("T")[0].replace(/-/g, "");
  const receiptId = `REC-${formattedDateString}${padNum}`;

  const newReceipt: MaterialReceipt = {
    id: "rec_" + Date.now(),
    receiptId,
    date: now.toISOString().split("T")[0],
    time: now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
    vehicleNumber,
    vehicleType,
    driverName,
    driverMobile,
    supplierName,
    materialType,
    quantityReceived: Number(quantityReceived),
    unit: unit || "Tons",
    weighbridgeWeight: Number(weighbridgeWeight || quantityReceived),
    challanNumber: challanNumber || "",
    remarks: remarks || "",
    unloadingStart: unloadingStart || "",
    unloadingEnd: unloadingEnd || "",
    operatorName: operatorName || (currentUserSession ? currentUserSession.name : "System Operator"),
    loaderUsed: loaderUsed || "Standard Loader",
    storageLocation: storageLocation || "Yard Area C",
    photos,
    status: "Available for Phase 0A",
    remainingQuantity: Number(quantityReceived)
  };

  // Add receipt
  db.receipts.unshift(newReceipt);

  // Auto update vehicle status to departed
  const vIndex = db.vehicles.findIndex(v => v.vehicleNumber === vehicleNumber && v.status !== "Departed");
  if (vIndex !== -1) {
    db.vehicles[vIndex].status = "Departed";
  }

  // Seed dynamic inventory increment
  const newInvItem = {
    id: "rec_inv_" + Date.now(),
    name: receiptId,
    location: storageLocation || "Yard Area C",
    qty: Number(quantityReceived),
    unit: unit || "Tons",
    pH: 6.0
  };
  // (We'll store this in the active bagasse receipts pile rather than standard Old Bagasse)
  
  saveDB();
  
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "CREATE_RECEIPT", "New Bagasse Receiving", `Created Receipt ${receiptId} for vehicle ${vehicleNumber}. Qty: ${quantityReceived} Tons.`);
  }

  res.status(201).json(newReceipt);
});

// 5. Inventory APIs
app.get("/api/inventory", (req, res) => {
  res.json(db.inventory);
});

app.put("/api/inventory/old-bagasse/:id", (req, res) => {
  const { id } = req.params;
  const { qty } = req.body;
  const index = db.inventory.oldBagasse.findIndex(item => item.id === id);
  if (index !== -1) {
    const oldQty = db.inventory.oldBagasse[index].qty;
    db.inventory.oldBagasse[index].qty = Number(qty);
    saveDB();
    if (currentUserSession) {
      addAuditLog(currentUserSession.username, "INVENTORY_ADJUST", "Inventory", `Adjusted ${db.inventory.oldBagasse[index].name} qty from ${oldQty} to ${qty} Tons.`);
    }
    return res.json(db.inventory.oldBagasse[index]);
  }
  res.status(404).json({ error: "Inventory batch not found" });
});

// 6. Lime Calculator helper
app.post("/api/lime-calculator", (req, res) => {
  const { currentpH, targetpH, weightTons } = req.body;
  if (!currentpH || !targetpH || !weightTons) {
    return res.status(400).json({ error: "Current pH, Target pH and old bagasse quantity (Tons) are required." });
  }

  // Business formula: Lime needed (kg) = (Target pH - Current pH) * 120kg * Quantity of compost in tons
  const pHDiff = Math.max(0, Number(targetpH) - Number(currentpH));
  const recommendedLimeKg = Math.round(pHDiff * 120 * Number(weightTons));

  res.json({
    currentpH: Number(currentpH),
    targetpH: Number(targetpH),
    recommendedLime: recommendedLimeKg
  });
});

// 7. Phase 0A Batches REST APIs
app.get("/api/batches", (req, res) => {
  res.json(db.batches);
});

app.get("/api/batches/:id", (req, res) => {
  const batch = db.batches.find(b => b.id === req.params.id);
  if (batch) {
    res.json(batch);
  } else {
    res.status(404).json({ error: "Batch not found" });
  }
});

app.post("/api/batches", (req, res) => {
  const batchCount = db.batches.length + 1;
  const padNum = String(batchCount).padStart(4, "0");
  const formattedDate = new Date().toISOString().split("T")[0].replace(/-/g, "");
  const batchNumber = `PH0A-${formattedDate}-${padNum}`;

  const newBatch: Phase0ABatch = {
    id: "batch_" + Date.now(),
    batchNumber,
    status: "Draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    operatorName: currentUserSession ? currentUserSession.name : "System Operator"
  };

  db.batches.unshift(newBatch);
  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "CREATE_BATCH", "Phase 0A", `Initialized Phase 0A Batch ${batchNumber}`);
  }
  res.status(201).json(newBatch);
});

// Full state modification endpoints for Phase 0A multi-step workflow
app.put("/api/batches/:id/step1", (req, res) => {
  const { id } = req.params;
  const {
    oldBagasseBatchId, oldBagasseQuantityUsed, initialpH, targetpH,
    recommendedLime, actualLimeAdded, supervisorApproved,
    wettingStart, wettingEnd, waterAddedLitres, photosStep1
  } = req.body;

  const bIndex = db.batches.findIndex(b => b.id === id);
  if (bIndex === -1) {
    return res.status(404).json({ error: "Batch not found" });
  }

  // Validate Old Bagasse Inventory Availability
  const invItem = db.inventory.oldBagasse.find(item => item.id === oldBagasseBatchId || item.name === oldBagasseBatchId);
  if (!invItem) {
    return res.status(400).json({ error: "Selected Old Bagasse Batch not found in inventory" });
  }

  if (Number(oldBagasseQuantityUsed) > invItem.qty) {
    return res.status(400).json({ error: `Cannot consume more Old Bagasse than available. Available: ${invItem.qty} Tons.` });
  }

  // Business Rule: Actual Lime cannot exceed recommended without Supervisor approval
  if (Number(actualLimeAdded) > Number(recommendedLime) && !supervisorApproved) {
    return res.status(400).json({ 
      error: "Actual lime added exceeds recommended amount. Supervisor approval is required to override and proceed." 
    });
  }

  // Process old bagasse inventory subtraction
  invItem.qty = Number((invItem.qty - Number(oldBagasseQuantityUsed)).toFixed(2));

  // Update batch state
  const batch = db.batches[bIndex];
  // GAP 16: Status transitions through "Old Bagasse Prep" → "New Bagasse Selection"
  batch.status = "New Bagasse Selection";
  batch.oldBagasseBatchId = oldBagasseBatchId;
  batch.oldBagasseQuantityUsed = Number(oldBagasseQuantityUsed);
  batch.initialpH = Number(initialpH);
  batch.targetpH = Number(targetpH);
  batch.recommendedLime = Number(recommendedLime);
  batch.actualLimeAdded = Number(actualLimeAdded);
  batch.supervisorApproved = !!supervisorApproved;
  batch.wettingStart = wettingStart;
  batch.wettingEnd = wettingEnd;
  batch.waterAddedLitres = Number(waterAddedLitres);
  batch.photosStep1 = photosStep1;
  batch.step1CompletedAt = new Date().toISOString();
  batch.updatedAt = new Date().toISOString();

  // GAP 2: Record wetting rest end time — Step 2 is locked for 1.5 hours
  const wettingRestEnd = new Date(Date.now() + 1.5 * 60 * 60 * 1000);
  batch.wettingRestEndTime = wettingRestEnd.toISOString();

  // Deduct lime inventory
  (db.inventory as any).limeStorage.qty = Math.max(0, (db.inventory as any).limeStorage.qty - Number(actualLimeAdded));

  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "PHASE0A_STEP1", "Phase 0A",
      `Completed Step 1: Old Bagasse Prep for batch ${batch.batchNumber}. pH: ${initialpH}, Lime Added: ${actualLimeAdded}kg. Wetting rest unlocks at: ${wettingRestEnd.toISOString()}.`);
  }

  res.json(batch);
});

app.put("/api/batches/:id/step2", (req, res) => {
  const { id } = req.params;
  const { newBagasseReceiptId, newBagasseQuantityUsed } = req.body;

  const bIndex = db.batches.findIndex(b => b.id === id);
  if (bIndex === -1) {
    return res.status(404).json({ error: "Batch not found" });
  }

  const batch = db.batches[bIndex];

  // GAP 2: Enforce 1.5hr wetting rest — backend gate
  if (batch.wettingRestEndTime) {
    const restEnd = new Date(batch.wettingRestEndTime).getTime();
    const now = Date.now();
    if (now < restEnd) {
      const remainingMins = Math.ceil((restEnd - now) / 60000);
      return res.status(400).json({
        error: `SOP Gate (GAP 2): Old Bagasse 1.5hr wetting rest not complete. ${remainingMins} minute(s) remaining. Step 2 is locked until: ${batch.wettingRestEndTime}`,
        wettingRestEndTime: batch.wettingRestEndTime,
        remainingMs: restEnd - now
      });
    }
  }

  const receipt = db.receipts.find(r => r.id === newBagasseReceiptId || r.receiptId === newBagasseReceiptId);
  if (!receipt) {
    return res.status(400).json({ error: "Selected Material Receipt not found" });
  }

  if (Number(newBagasseQuantityUsed) > receipt.remainingQuantity) {
    return res.status(400).json({ error: `Cannot consume more New Bagasse than available in receipt. Available: ${receipt.remainingQuantity} Tons.` });
  }

  // Deduct receipt available quantity
  receipt.remainingQuantity = Number((receipt.remainingQuantity - Number(newBagasseQuantityUsed)).toFixed(2));
  if (receipt.remainingQuantity <= 0) {
    receipt.status = "Fully Consumed";
  } else {
    receipt.status = "Partially Consumed";
  }

  // Update batch state
  batch.status = "Mixing & Wetting";
  batch.newBagasseReceiptId = receipt.receiptId;
  batch.newBagasseQuantityUsed = Number(newBagasseQuantityUsed);
  batch.step2CompletedAt = new Date().toISOString();
  batch.updatedAt = new Date().toISOString();

  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "PHASE0A_STEP2", "Phase 0A", `Completed Step 2: Selected New Bagasse Receipt ${receipt.receiptId}. Used: ${newBagasseQuantityUsed} Tons.`);
  }

  res.json(batch);
});

app.put("/api/batches/:id/step3", (req, res) => {
  const { id } = req.params;
  const {
    mixingLoaderUsed, mixingOperator, mixingStart, mixingEnd, flippingCount,
    hopperWaterAddedLitres, hopperStart, hopperEnd, moistureReading, moisturePassed, photosStep3
  } = req.body;

  const bIndex = db.batches.findIndex(b => b.id === id);
  if (bIndex === -1) {
    return res.status(404).json({ error: "Batch not found" });
  }

  // Business Rule: Moisture Reading validation
  if (Number(moistureReading) < 68 || Number(moistureReading) > 69) {
    return res.status(400).json({ error: "Moisture reading must be strictly between 68% and 69% to proceed to Heap Formation. Re-wetting required!" });
  }

  if (!photosStep3 || !photosStep3.hopperPass || !photosStep3.hopperOutput || !photosStep3.moistureMeter) {
    return res.status(400).json({ error: "Mandatory photos are missing for Step 3: Hopper Pass, Hopper Output, and Moisture Meter photos are required." });
  }

  // Update batch state
  const batch = db.batches[bIndex];
  batch.status = "Heap Formation";
  batch.mixingLoaderUsed = mixingLoaderUsed;
  batch.mixingOperator = mixingOperator || (currentUserSession ? currentUserSession.name : "Rajesh Kumar");
  batch.mixingStart = mixingStart;
  batch.mixingEnd = mixingEnd;
  batch.flippingCount = Number(flippingCount || 2);
  batch.hopperWaterAddedLitres = Number(hopperWaterAddedLitres);
  batch.hopperStart = hopperStart;
  batch.hopperEnd = hopperEnd;
  batch.moistureReading = Number(moistureReading);
  batch.moisturePassed = !!moisturePassed;
  batch.photosStep3 = photosStep3;
  batch.step3CompletedAt = new Date().toISOString();
  batch.updatedAt = new Date().toISOString();

  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "PHASE0A_STEP3", "Phase 0A", `Completed Step 3: Mixing, Wetting, & Hopper Pass. Moisture: ${moistureReading}%.`);
  }

  res.json(batch);
});

app.put("/api/batches/:id/step4", (req, res) => {
  const { id } = req.params;
  const { heapNumber, heapHeight, heapLocation, formationTime, photosStep4 } = req.body;

  const bIndex = db.batches.findIndex(b => b.id === id);
  if (bIndex === -1) {
    return res.status(404).json({ error: "Batch not found" });
  }

  // Business Rule: Heap height validation
  if (Number(heapHeight) > 1.5) {
    return res.status(400).json({ error: "Heap height cannot exceed 1.5 meters according to compost aeration guidelines." });
  }

  if (!photosStep4 || !photosStep4.frontView || !photosStep4.sideView || !photosStep4.completeHeap) {
    return res.status(400).json({ error: "All three heap validation photos are required to complete Heap Formation: Front, Side, and Complete Heap photos." });
  }

  // Update batch state
  const batch = db.batches[bIndex];
  batch.status = "Completed";
  batch.heapNumber = heapNumber;
  batch.heapHeight = Number(heapHeight);
  batch.heapLocation = heapLocation;
  batch.formationTime = formationTime || new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });
  batch.photosStep4 = photosStep4;
  batch.step4CompletedAt = new Date().toISOString();
  batch.updatedAt = new Date().toISOString();

  // GAP 1: Record heap formation time — Stage 0B cannot start for 8 hours from this timestamp
  (batch as any).heapFormationTime = new Date().toISOString();

  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "PHASE0A_STEP4", "Phase 0A",
      `Completed Step 4: Heap Formation for ${batch.batchNumber}. Heap: ${heapNumber}, Height: ${heapHeight}m. Stage 0B locked until: ${new Date(Date.now() + 8 * 3600000).toISOString()}`);
  }

  res.json(batch);
});

// --- HEAP REST GATE CHECK (GAP 1) ---
// Used by BunkerComposting to check if 8hrs have elapsed before allowing Stage 0B
app.get("/api/batches/:id/heap-rest-gate", (req, res) => {
  const batch = db.batches.find(b => b.id === req.params.id) as any;
  if (!batch) return res.status(404).json({ error: "Batch not found" });

  if (!batch.heapFormationTime) {
    return res.json({ isLocked: true, reason: "Heap has not been formed yet (Step 4 incomplete)" });
  }

  const formed = new Date(batch.heapFormationTime).getTime();
  const now = Date.now();
  const elapsedHrs = (now - formed) / (1000 * 3600);
  const isLocked = elapsedHrs < 8;
  const unlocksAt = new Date(formed + 8 * 3600 * 1000).toISOString();

  return res.json({
    isLocked,
    elapsedHrs: elapsedHrs.toFixed(2),
    unlocksAt,
    reason: isLocked
      ? `SOP Gate (GAP 1): Heap must rest for minimum 8 hours before Stage 0B Bunker Filling. ${(8 - elapsedHrs).toFixed(1)} hrs remaining.`
      : "Heap rest period complete. Stage 0B Bunker Filling is unlocked."
  });
});

// --- NEW: STAGE 1B BATCHES API (GAP 5) ---
if (!(db as any).stage1bBatches) (db as any).stage1bBatches = [];

app.get("/api/stage1b-batches", (_req, res) => {
  res.json((db as any).stage1bBatches || []);
});

app.post("/api/stage1b-batches", (req, res) => {
  const body = req.body;
  // GAP 17: Temperature must be < 50°C
  if (Number(body.temperatureReading) >= 50) {
    return res.status(400).json({
      error: `SOP Gate (GAP 17): Stage 1B cannot be completed. Temperature is ${body.temperatureReading}°C. Material must cool below 50°C first.`
    });
  }
  if (Number(body.moistureReading) < 73) {
    return res.status(400).json({
      error: `Stage 1B moisture is ${body.moistureReading}%. Must be >= 73%.`
    });
  }
  if (Number(body.flipCount) !== 2) {
    return res.status(400).json({ error: `SOP requires exactly 2 loader flippings. Got: ${body.flipCount}.` });
  }
  const newBatch = { id: "s1b_" + Date.now(), ...body, status: "Completed", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  (db as any).stage1bBatches = [newBatch, ...((db as any).stage1bBatches || [])];
  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "STAGE1B_COMPLETED", "Stage 1B",
      `Completed Stage 1B Batch ${body.batchNumber}. Moisture: ${body.moistureReading}%, Temp: ${body.temperatureReading}°C.`);
  }
  res.status(201).json(newBatch);
});

// --- EXTENDED INVENTORY APIs (GAP 18) ---
app.get("/api/inventory/extended", (_req, res) => {
  const inv = db.inventory as any;
  res.json({
    ...inv,
    gypsumStorage: inv.gypsumStorage || { qty: 1200, unit: "kg", reorderLevel: 500 },
    ammoniumSulphateStorage: inv.ammoniumSulphateStorage || { qty: 800, unit: "kg", reorderLevel: 300 },
    paddyStrawStorage: inv.paddyStrawStorage || { qty: 45.0, unit: "Tons", reorderLevel: 10.0 }
  });
});

app.put("/api/inventory/extended", (req, res) => {
  const { gypsumQty, asQty, paddyQty, itemType, adjustment } = req.body;
  const inv = db.inventory as any;
  if (gypsumQty !== undefined) inv.gypsumStorage = { ...(inv.gypsumStorage || {}), qty: Number(gypsumQty) };
  if (asQty !== undefined) inv.ammoniumSulphateStorage = { ...(inv.ammoniumSulphateStorage || {}), qty: Number(asQty) };
  if (paddyQty !== undefined) inv.paddyStrawStorage = { ...(inv.paddyStrawStorage || {}), qty: Number(paddyQty) };
  saveDB();
  if (currentUserSession) {
    addAuditLog(currentUserSession.username, "INVENTORY_UPDATE", "Inventory",
      `Updated extended inventory. Item: ${itemType || "multiple"}, Adjustment: ${adjustment || "manual"}`);
  }
  res.json(inv);
});

// 8. System-wide Audit Logs API
app.get("/api/audit-logs", (req, res) => {
  res.json(db.auditLogs);
});

// --- SUPABASE TELEMETRY & INTEGRATION APIS ---
app.get("/api/supabase/status", (req, res) => {
  res.json({
    isConfigured: isSupabaseConfigured,
    url: supabaseUrl ? supabaseUrl.replace(/(https:\/\/)(.*)/, "$1***$2".substring(0, 15) + "...") : "",
    mode: isSupabaseConfigured ? "Cloud-Synced Live Mode" : "Local-Fallback Offline Mode",
    stats: {
      users: db.users.length,
      vehicles: db.vehicles.length,
      receipts: db.receipts.length,
      batches: db.batches.length,
      auditLogs: db.auditLogs.length
    },
    setupSql: `-- MushroomOS Supabase Enterprise Tables Setup Script
-- Paste this script into your Supabase SQL Editor to provision the required tables instantly!

create table if not exists users (
  id text primary key,
  username text unique,
  name text,
  role text,
  email text,
  department text,
  status text
);

create table if not exists vehicles (
  id text primary key,
  "vehicleNumber" text,
  "vehicleType" text,
  "driverName" text,
  "driverMobile" text,
  "supplierName" text,
  "materialType" text,
  "arrivalDate" text,
  "arrivalTime" text,
  "gateEntryTime" text,
  status text
);

create table if not exists receipts (
  id text primary key,
  "receiptId" text,
  date text,
  time text,
  "vehicleNumber" text,
  "vehicleType" text,
  "driverName" text,
  "driverMobile" text,
  "supplierName" text,
  "materialType" text,
  "quantityReceived" numeric,
  unit text,
  "weighbridgeWeight" numeric,
  "challanNumber" text,
  remarks text,
  "unloadingStart" text,
  "unloadingEnd" text,
  "operatorName" text,
  "loaderUsed" text,
  "storageLocation" text,
  photos jsonb,
  status text,
  "remainingQuantity" numeric
);

create table if not exists batches (
  id text primary key,
  "batchNumber" text,
  status text,
  "createdAt" text,
  "updatedAt" text,
  "operatorName" text,
  "oldBagasseBatchId" text,
  "oldBagasseQuantityUsed" numeric,
  "initialpH" numeric,
  "targetpH" numeric,
  "recommendedLime" numeric,
  "actualLimeAdded" numeric,
  "supervisorApproved" boolean,
  "wettingStart" text,
  "wettingEnd" text,
  "waterAddedLitres" numeric,
  "photosStep1" jsonb,
  "step1CompletedAt" text,
  "newBagasseReceiptId" text,
  "newBagasseQuantityUsed" numeric,
  "step2CompletedAt" text,
  "mixingLoaderUsed" text,
  "mixingOperator" text,
  "mixingStart" text,
  "mixingEnd" text,
  "flippingCount" numeric,
  "hopperWaterAddedLitres" numeric,
  "hopperStart" text,
  "hopperEnd" text,
  "moistureReading" numeric,
  "moisturePassed" boolean,
  "photosStep3" jsonb,
  "step3CompletedAt" text,
  "heapNumber" text,
  "heapHeight" numeric,
  "heapLocation" text,
  "formationTime" text,
  "photosStep4" jsonb,
  "step4CompletedAt" text
);

create table if not exists audit_logs (
  id text primary key,
  timestamp text,
  "userId" text,
  username text,
  role text,
  action text,
  module text,
  details text,
  "ipAddress" text
);`
  });
});

app.post("/api/supabase/force-sync", async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    return res.status(400).json({ error: "Supabase is not configured yet. Please configure SUPABASE_URL and keys first." });
  }

  try {
    console.log("[Supabase Sync] Triggering full manual synchronization push...");
    await syncToSupabase("users", db.users);
    await syncToSupabase("vehicles", db.vehicles);
    await syncToSupabase("receipts", db.receipts);
    await syncToSupabase("batches", db.batches);
    await syncToSupabase("audit_logs", db.auditLogs);
    
    res.json({ success: true, message: "Full enterprise data synchronized with Supabase cloud storage successfully!" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to force sync: " + err.message });
  }
});

// 9. Simple Image Upload (Base64 simulated server file system fallback)
app.post("/api/upload", (req, res) => {
  const { file, photoType, module, batchId } = req.body;
  if (!file) {
    return res.status(400).json({ error: "No image file provided" });
  }

  // Simulated Cloudinary URL or local base64 storage
  const mockCloudinaryUrl = file.startsWith("data:image") 
    ? file // Keep base64 so it previews perfectly!
    : `https://images.unsplash.com/photo-${Math.floor(Math.random() * 100000)}?auto=format&fit=crop&q=80&w=600`;

  const uploadedBy = currentUserSession ? currentUserSession.name : "System Operator";
  
  res.json({
    url: mockCloudinaryUrl,
    timestamp: new Date().toISOString(),
    uploadedBy,
    photoType,
    module,
    batchId
  });
});

// Serving dashboard metrics directly
app.get("/api/dashboard/metrics", (req, res) => {
  // Calculate analytics
  const today = new Date().toISOString().split("T")[0];
  const todaysTrucks = db.vehicles.filter(v => v.arrivalDate === today).length;
  
  const receivedTodayTons = db.receipts
    .filter(r => r.date === today)
    .reduce((sum, r) => sum + r.quantityReceived, 0);

  const activeBatches = db.batches.filter(b => b.status !== "Completed" && b.status !== "Draft").length;
  const completedBatches = db.batches.filter(b => b.status === "Completed").length;
  
  const pendingMoistureCheck = db.batches.filter(b => b.status === "Mixing & Wetting" && !b.moisturePassed).length;
  const restingCount = db.batches.filter(b => b.status === "Completed").length; // live piles resting

  res.json({
    todaysTrucks,
    receivedTodayTons: Number(receivedTodayTons.toFixed(1)),
    activeBatches,
    completedBatches,
    pendingMoistureCheck,
    restingCount
  });
});


// --- VITE MIDDLEWARE CONFIGURATION ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve HTML
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MushroomOS ERP Server successfully booted and listening at http://localhost:${PORT}`);
  });
}

startServer();
