import React, { useState, useEffect } from "react";
import { LayoutDashboard, Truck, Sprout, Warehouse, FileText, Users, Settings, LogOut, Bell, Menu, ShieldAlert, CheckCircle, Database, X, Layers, Activity, GitBranch, Cpu, Award, Sun, Moon } from "lucide-react";

import Dashboard from "./components/Dashboard";
import BagasseReceiving from "./components/BagasseReceiving";
import Phase0A from "./components/Phase0A";
import Inventory from "./components/Inventory";
import Reports from "./components/Reports";
import UsersList from "./components/Users";
import SettingsPanel from "./components/Settings";

// Enterprise MES Modular Components
import BunkerComposting from "./components/BunkerComposting";
import RawPreTreatment from "./components/RawPreTreatment";
import TunnelManagement from "./components/TunnelManagement";
import Logistics from "./components/Logistics";
import SensorManagement from "./components/SensorManagement";
import WorkflowEngine from "./components/WorkflowEngine";
import NotificationCenter from "./components/NotificationCenter";
import OwnerDashboard from "./components/OwnerDashboard";
import AIModule from "./components/AIModule";

// NEW: Stage 1B Module (GAP 5)
import Stage1B from "./modules/stage1b/Stage1B";

import { User, Vehicle, MaterialReceipt, Phase0ABatch, AuditLog, InventoryStatus, DashboardMetrics } from "./types";

export default function App() {
  const [activeScreen, setActiveScreen] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Core Database States
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [receipts, setReceipts] = useState<MaterialReceipt[]>([]);
  const [batches, setBatches] = useState<Phase0ABatch[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [inventory, setInventory] = useState<InventoryStatus>({
    oldBagasse: [],
    limeStorage: { qty: 0, unit: "kg" },
    waterSourceStatus: ""
  });
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    todaysTrucks: 0,
    receivedTodayTons: 0,
    activeBatches: 0,
    completedBatches: 0,
    pendingMoistureCheck: 0,
    restingCount: 0
  });

  const [supabaseStatus, setSupabaseStatus] = useState<any>(null);

  // Initial Bootstrap Loader
  const fetchAllData = async () => {
    try {
      // Fetch telemetry status
      const sbRes = await fetch("/api/supabase/status");
      const sbData = await sbRes.json();
      setSupabaseStatus(sbData);

      // Fetch dashboard analytics
      const metricsRes = await fetch("/api/dashboard/metrics");
      const metricsData = await metricsRes.json();
      setMetrics(metricsData);

      // Fetch recent audit logs
      const logsRes = await fetch("/api/audit-logs");
      const logsData = await logsRes.json();
      setAuditLogs(logsData);

      // We can boot with defaults and let local state drive the rich user interface
    } catch (err) {
      console.warn("Express server bootstrapping, using fallback state...", err);
    }
  };

  useEffect(() => {
    // Generate initial high-fidelity state objects
    const defaultUsers: User[] = [
      { id: "u1", username: "admin", name: "Anand Verma", role: "Admin", email: "anand.verma@mushroomos.com", department: "Operations Control", status: "Active" },
      { id: "u2", username: "super", name: "Vikram Malhotra", role: "Supervisor", email: "v.malhotra@mushroomos.com", department: "QC Inspection", status: "Active" },
      { id: "u3", username: "operator", name: "Rajesh Kumar", role: "Operator", email: "rajesh.kumar@mushroomos.com", department: "Compost Yard", status: "Active" },
      { id: "u4", username: "manager", name: "Suresh Gupta", role: "Manager", email: "s.gupta@mushroomos.com", department: "Plant General Administration", status: "Active" }
    ];

    const defaultVehicles: Vehicle[] = [
      { id: "v1", vehicleNumber: "HR-55-A-4122", vehicleType: "10-Wheeler Tipper", driverName: "Satnam Singh", driverMobile: "+91 98765 43210", supplierName: "Hindustan Agro Co.", materialType: "Raw Bagasse", arrivalDate: new Date().toISOString().split("T")[0], arrivalTime: "08:15", status: "Weighed" },
      { id: "v2", vehicleNumber: "UP-16-T-8824", vehicleType: "Tractor Trolley", driverName: "Ramesh Yadav", driverMobile: "+91 99112 23344", supplierName: "Kisan Feedstocks", materialType: "Raw Bagasse", arrivalDate: new Date().toISOString().split("T")[0], arrivalTime: "09:30", status: "Entered" }
    ];

    const defaultReceipts: MaterialReceipt[] = [
      {
        id: "rec1",
        receiptId: "REC-20260626-001",
        date: new Date().toISOString().split("T")[0],
        time: "08:45",
        vehicleNumber: "HR-55-A-4122",
        vehicleType: "10-Wheeler Tipper",
        driverName: "Satnam Singh",
        supplierName: "Hindustan Agro Co.",
        materialType: "Raw Bagasse",
        quantityReceived: 12.5,
        unit: "Tons",
        weighbridgeWeight: 18.2,
        challanNumber: "CHL-9921",
        unloadingStart: "08:50",
        unloadingEnd: "09:15",
        operatorName: "Rajesh Kumar",
        loaderUsed: "CAT-924K Loader",
        storageLocation: "Hangar Bin A1",
        photos: { truckSheet: "", sensor: "", height: "" },
        status: "Available for Phase 0A",
        remainingQuantity: 12.5
      }
    ];

    const defaultBatches: Phase0ABatch[] = [
      {
        id: "b1",
        batchNumber: "PH0A-2026-062601",
        status: "Draft",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        operatorName: "Rajesh Kumar"
      }
    ];

    const defaultInventory: InventoryStatus = {
      oldBagasse: [
        { id: "OB1", name: "OB-BATCH-2026-12", location: "South Yard Area 2", qty: 35.0, unit: "Tons", pH: 6.0 },
        { id: "OB2", name: "OB-BATCH-2026-15", location: "South Yard Area 5", qty: 118.5, unit: "Tons", pH: 6.2 },
        { id: "OB3", name: "OB-BATCH-2026-18", location: "Covered Pile G4", qty: 210.0, unit: "Tons", pH: 5.9 }
      ],
      limeStorage: { qty: 2450, unit: "kg" },
      waterSourceStatus: "Operational - Flow rate 180L/min"
    };

    setUsers(defaultUsers);
    setCurrentUser(defaultUsers[2]); // Default starts as Operator Rajesh
    setVehicles(defaultVehicles);
    setReceipts(defaultReceipts);
    setBatches(defaultBatches);
    setInventory(defaultInventory);

    if (typeof window !== "undefined") {
      setSidebarOpen(window.innerWidth >= 1024);
    }

    fetchAllData();
  }, []);

  // Sync internal local stats helper
  const recomputeMetrics = () => {
    const today = new Date().toISOString().split("T")[0];
    const todaysTrucks = vehicles.filter(v => v.arrivalDate === today).length;
    const receivedTodayTons = receipts
      .filter(r => r.date === today)
      .reduce((sum, r) => sum + r.quantityReceived, 0);

    const activeBatches = batches.filter(b => b.status !== "Completed").length;
    const completedBatches = batches.filter(b => b.status === "Completed").length;
    const pendingMoistureCheck = batches.filter(b => b.status === "Mixing & Wetting" && !b.moisturePassed).length;

    setMetrics({
      todaysTrucks,
      receivedTodayTons: Number(receivedTodayTons.toFixed(1)),
      activeBatches,
      completedBatches,
      pendingMoistureCheck,
      restingCount: completedBatches
    });
  };

  // State manipulation triggers (connected to mock endpoints and local state synchronization)
  const handleAddVehicle = (v: Partial<Vehicle>) => {
    const newV: Vehicle = {
      id: "v_" + Date.now(),
      vehicleNumber: v.vehicleNumber || "",
      vehicleType: v.vehicleType || "10-Wheeler Tipper",
      driverName: v.driverName || "",
      driverMobile: v.driverMobile,
      supplierName: v.supplierName || "",
      materialType: "Raw Bagasse",
      arrivalDate: new Date().toISOString().split("T")[0],
      arrivalTime: new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
      status: v.status as any || "Entered"
    };

    const updated = [newV, ...vehicles];
    setVehicles(updated);

    // Append Audit log
    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "VEHICLE_ARRIVAL",
      module: "New Bagasse Receiving",
      details: `Vehicle ${newV.vehicleNumber} checked-in at yard Gate 1.`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleAddReceipt = (r: Partial<MaterialReceipt>) => {
    const newR: MaterialReceipt = {
      id: "rec_" + Date.now(),
      receiptId: r.receiptId || "",
      date: r.date || "",
      time: r.time || "",
      vehicleNumber: r.vehicleNumber || "",
      vehicleType: r.vehicleType || "",
      driverName: r.driverName || "",
      driverMobile: r.driverMobile,
      supplierName: r.supplierName || "",
      materialType: r.materialType || "Raw Bagasse",
      quantityReceived: Number(r.quantityReceived || 0),
      unit: r.unit || "Tons",
      weighbridgeWeight: Number(r.weighbridgeWeight || 0),
      challanNumber: r.challanNumber,
      remarks: r.remarks,
      unloadingStart: r.unloadingStart || "",
      unloadingEnd: r.unloadingEnd || "",
      operatorName: r.operatorName || "",
      loaderUsed: r.loaderUsed || "",
      storageLocation: r.storageLocation || "",
      photos: r.photos as any,
      status: "Available for Phase 0A",
      remainingQuantity: Number(r.quantityReceived || 0)
    };

    setReceipts(prev => [newR, ...prev]);

    // Update vehicle status to Departed
    setVehicles(prev => prev.map(v => v.vehicleNumber === newR.vehicleNumber ? { ...v, status: "Departed" } : v));

    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "RECEIPT_GENERATED",
      module: "New Bagasse Receiving",
      details: `Generated material receipt ${newR.receiptId} for ${newR.quantityReceived} Tons.`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleUpdateBatchStep1 = (id: string, step1Data: any) => {
    setBatches(prev => prev.map(b => b.id === id ? {
      ...b,
      ...step1Data,
      status: "New Bagasse Selection",
      updatedAt: new Date().toISOString()
    } : b));

    // Deduct old bagasse inventory
    setInventory(prev => {
      const updatedPiles = prev.oldBagasse.map(pile => 
        pile.id === step1Data.oldBagasseBatchId ? { ...pile, qty: Math.max(0, pile.qty - step1Data.oldBagasseQuantityUsed) } : pile
      );
      return { ...prev, oldBagasse: updatedPiles };
    });

    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "BATCH_STEP1_COMPLETE",
      module: "Phase 0A",
      details: `Completed Step 1: Old Bagasse Titration with ${step1Data.actualLimeAdded}kg lime added.`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleUpdateBatchStep2 = (id: string, step2Data: any) => {
    setBatches(prev => prev.map(b => b.id === id ? {
      ...b,
      ...step2Data,
      status: "Mixing & Wetting",
      updatedAt: new Date().toISOString()
    } : b));

    // Deduct new bagasse receipt availability
    setReceipts(prev => prev.map(r => 
      r.receiptId === step2Data.newBagasseReceiptId ? { ...r, remainingQuantity: Math.max(0, r.remainingQuantity - step2Data.newBagasseQuantityUsed) } : r
    ));

    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "BATCH_STEP2_COMPLETE",
      module: "Phase 0A",
      details: `Completed Step 2: Selected New Bagasse Quantity ${step2Data.newBagasseQuantityUsed} Tons.`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleUpdateBatchStep3 = (id: string, step3Data: any) => {
    setBatches(prev => prev.map(b => b.id === id ? {
      ...b,
      ...step3Data,
      status: "Heap Formation",
      updatedAt: new Date().toISOString()
    } : b));

    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "BATCH_STEP3_COMPLETE",
      module: "Phase 0A",
      details: `Completed Step 3: Mixing & moisture check approved at ${step3Data.moistureReading}%.`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleUpdateBatchStep4 = (id: string, step4Data: any) => {
    setBatches(prev => prev.map(b => b.id === id ? {
      ...b,
      ...step4Data,
      status: "Completed",
      updatedAt: new Date().toISOString()
    } : b));

    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "BATCH_STEP4_COMPLETE",
      module: "Phase 0A",
      details: `Completed Step 4: Pile heap structured at ${step4Data.heapNumber} (Height: ${step4Data.heapHeight}m).`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleStartNewBatch = () => {
    const generatedNum = `PH0A-2026-06260${batches.length + 1}`;
    const newB: Phase0ABatch = {
      id: "b_" + Date.now(),
      batchNumber: generatedNum,
      status: "Draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      operatorName: currentUser?.name || "Rajesh Kumar"
    };

    setBatches(prev => [newB, ...prev]);
    setActiveScreen("Module 2");

    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action: "BATCH_STARTED",
      module: "Phase 0A",
      details: `Initialized composting batch: ${newB.batchNumber}`
    };
    setAuditLogs(prev => [newLog, ...prev]);
    setTimeout(recomputeMetrics, 50);
  };

  const handleAppendLog = (action: string, module: string, details: string) => {
    const newLog: AuditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || "u3",
      username: currentUser?.username || "operator",
      role: currentUser?.role || "Operator",
      action,
      module,
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleSwitchUser = (username: string) => {
    const target = users.find(u => u.username === username);
    if (target) {
      setCurrentUser(target);
      const newLog: AuditLog = {
        id: "log_" + Date.now(),
        timestamp: new Date().toISOString(),
        userId: target.id,
        username: target.username,
        role: target.role,
        action: "ROLE_SWITCH",
        module: "Access Control",
        details: `Simulated worker switched session to role: ${target.role} (${target.name}).`
      };
      setAuditLogs(prev => [newLog, ...prev]);
    }
  };

  const handleForceSync = async () => {
    try {
      const res = await fetch("/api/supabase/force-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      return await res.json();
    } catch (err) {
      return { success: false, error: "Network disconnect" };
    }
  };

  const handleNavigate = (screen: string) => {
    setActiveScreen(screen);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className={`min-h-screen bg-[#F4F7F6] dark:bg-[#0F172A] flex p-3 md:p-4 gap-4 transition-colors duration-300 ${darkMode ? "dark-theme" : ""}`} id="mushroomos-app">
      {/* Sidebar Backdrop for Mobile/Tablet */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dynamic Industrial Sidebar - Floating Glass Capsule */}
      <aside className={`bg-slate-900/95 text-white w-64 flex flex-col justify-between shrink-0 border border-slate-800/40 fixed inset-y-4 left-4 z-40 rounded-[24px] shadow-lg backdrop-blur-md lg:static lg:translate-x-0 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      } no-print`}>
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo Brand */}
          <div className="p-6 border-b border-slate-800/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-brand-600 rounded-xl flex items-center justify-center font-black text-white text-lg tracking-wider border border-brand-500 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
                M
              </div>
              <div>
                <h2 className="font-display font-extrabold tracking-tight text-sm text-white">MushroomOS</h2>
                <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Enterprise MES Suite</p>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg lg:hidden"
              aria-label="Close Sidebar"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Current Operator Badge */}
          <div className="px-6 py-4 border-b border-slate-800/30 bg-slate-950/20">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Authorized Console</span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <div className="h-7 w-7 bg-brand-600/20 text-brand-400 border border-brand-500/30 rounded-lg flex items-center justify-center text-xs font-bold font-display">
                {currentUser?.name.substring(0, 1)}
              </div>
              <div>
                <p className="text-xs font-bold text-white leading-none">{currentUser?.name}</p>
                <p className="text-[9px] text-slate-500 font-mono mt-1">{currentUser?.role.toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3.5 space-y-1">
            {[
              { label: "Dashboard", icon: LayoutDashboard },
              { label: "Module 1", labelAlt: "Gate Manifest", icon: Truck },
              { label: "Module 2", labelAlt: "Phase 0A Prep", icon: Sprout },
              { label: "BunkerComposting", labelAlt: "Bunker Composting (M3,4,5,10)", icon: Layers },
              { label: "RawPreTreatment", labelAlt: "Straw Pre-Treat (M6,7,8)", icon: Sprout },
              { label: "Stage1B", labelAlt: "Stage 1B — Bagasse+CM Mix", icon: Layers },
              { label: "TunnelManagement", labelAlt: "Tunnel Pasteurize (M9,11,12)", icon: Cpu },
              { label: "Logistics", labelAlt: "Fleet Logistics (M13,14)", icon: Truck },
              { label: "SensorManagement", labelAlt: "IoT Sensor Matrix (M16)", icon: Activity },
              { label: "WorkflowEngine", labelAlt: "Dynamic SOP Engine (M17)", icon: GitBranch },
              { label: "NotificationCenter", labelAlt: "Alerts Gateway (M18)", icon: Bell },
              { label: "OwnerDashboard", labelAlt: "Executive KPI Board (M19)", icon: Award },
              { label: "AIModule", labelAlt: "AI Copilot (M23)", icon: Cpu },
              { label: "Inventory", icon: Warehouse },
              { label: "Reports", labelAlt: "Trace & Audits", icon: FileText },
              { label: "Users", icon: Users },
              { label: "Settings", labelAlt: "Telemetry", icon: Settings }
            ].map((item) => {
              const IconComp = item.icon;
              const isActive = activeScreen === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => handleNavigate(item.label)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-600 to-green-500 text-white font-extrabold shadow-[inset_1px_1px_3px_rgba(255,255,255,0.35)]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <IconComp className="h-4.5 w-4.5 shrink-0" />
                  <span>{item.labelAlt || item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer info */}
        <div className="p-4 border-t border-slate-800/40 text-[9px] text-slate-500 font-mono flex justify-between items-center bg-slate-950/10">
          <span>PK-COMP-1</span>
          <span className="text-[9px] font-bold text-brand-500">v1.4.2</span>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 gap-4">
        {/* Top Header Bar - Glassmorphism Floating Capsule */}
        <header className="h-16 bg-white/75 dark:bg-slate-900/60 border border-white/50 dark:border-slate-800/30 backdrop-blur-md flex items-center justify-between px-6 shrink-0 rounded-[20px] shadow-xs no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden md:inline">Console Mode:</span>
              <select
                value={currentUser?.username || "operator"}
                onChange={(e) => handleSwitchUser(e.target.value)}
                className="text-xs border border-white/50 dark:border-slate-800/30 rounded-[10px] px-2.5 py-1.5 font-bold text-slate-700 dark:text-slate-350 bg-white/50 dark:bg-slate-950/40 focus:outline-none clay-input cursor-pointer"
              >
                {users.map(u => (
                  <option key={u.id} value={u.username}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database indicator */}
            <div className="flex items-center gap-1.5 text-[10px] font-mono border border-white/40 dark:border-slate-850 px-3 py-1.5 rounded-full bg-white/45 dark:bg-slate-950/30 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
              <Database className={`h-3.5 w-3.5 ${supabaseStatus?.isConfigured ? "text-emerald-500" : "text-slate-400"}`} />
              <span className={`font-semibold hidden sm:inline ${supabaseStatus?.isConfigured ? "text-emerald-700 dark:text-emerald-500" : "text-slate-500"}`}>
                {supabaseStatus?.isConfigured ? "Supabase Live" : "Local Sync"}
              </span>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 bg-white/60 dark:bg-slate-950/40 hover:bg-white/80 dark:hover:bg-slate-800 border border-white/50 dark:border-slate-800/30 rounded-full text-slate-500 dark:text-slate-400 hover:text-brand-600 transition-all cursor-pointer shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]"
              aria-label="Toggle Theme"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-500 animate-spin" style={{ animationDuration: '60s' }} /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notification alert bells */}
            <button className="relative p-2 bg-white/60 dark:bg-slate-950/40 border border-white/50 dark:border-slate-800/30 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-colors shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] cursor-pointer">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-brand-600 rounded-full animate-ping" />
            </button>
          </div>
        </header>

        {/* Dashboard/Active Work Module Stage */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeScreen === "Dashboard" && (
            <Dashboard
              metrics={metrics}
              vehicles={vehicles}
              receipts={receipts}
              batches={batches}
              logs={auditLogs}
              supabaseStatus={supabaseStatus}
              onNavigate={handleNavigate}
              onQuickStartBatch={handleStartNewBatch}
            />
          )}

          {activeScreen === "Module 1" && (
            <BagasseReceiving
              vehicles={vehicles}
              onAddVehicle={handleAddVehicle}
              onAddReceipt={handleAddReceipt}
              currentUser={currentUser}
            />
          )}

          {activeScreen === "Module 2" && (
            <Phase0A
              batches={batches}
              inventory={inventory}
              receipts={receipts}
              currentUser={currentUser}
              onUpdateBatchStep1={handleUpdateBatchStep1}
              onUpdateBatchStep2={handleUpdateBatchStep2}
              onUpdateBatchStep3={handleUpdateBatchStep3}
              onUpdateBatchStep4={handleUpdateBatchStep4}
              onStartNewBatch={handleStartNewBatch}
            />
          )}

          {activeScreen === "BunkerComposting" && (
            <BunkerComposting
              batches={batches}
              currentUser={currentUser}
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "RawPreTreatment" && (
            <RawPreTreatment
              currentUser={currentUser}
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "Stage1B" && (
            <Stage1B
              currentUser={currentUser}
              conditionedBunkers={batches
                .filter(b => b.status === "Completed")
                .map(b => ({ id: b.id, name: "Bunker Slot " + b.heapNumber, batchNum: b.batchNumber }))
              }
              chickenBatches={[]}
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "TunnelManagement" && (
            <TunnelManagement
              currentUser={currentUser}
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "Logistics" && (
            <Logistics
              currentUser={currentUser}
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "SensorManagement" && (
            <SensorManagement
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "WorkflowEngine" && (
            <WorkflowEngine
              onAddLog={handleAppendLog}
            />
          )}

          {activeScreen === "NotificationCenter" && (
            <NotificationCenter />
          )}

          {activeScreen === "OwnerDashboard" && (
            <OwnerDashboard />
          )}

          {activeScreen === "AIModule" && (
            <AIModule />
          )}

          {activeScreen === "Inventory" && (
            <Inventory
              inventory={inventory}
              currentUser={currentUser}
              onUpdateInventory={(updated) => setInventory(prev => ({ ...prev, ...updated }))}
            />
          )}

          {activeScreen === "Reports" && (
            <Reports
              vehicles={vehicles}
              receipts={receipts}
              batches={batches}
              logs={auditLogs}
            />
          )}

          {activeScreen === "Users" && (
            <UsersList
              users={users}
              currentUser={currentUser}
              onSwitchUser={handleSwitchUser}
            />
          )}

          {activeScreen === "Settings" && (
            <SettingsPanel
              supabaseStatus={supabaseStatus}
              onForceSync={handleForceSync}
            />
          )}
        </main>
      </div>
    </div>
  );
}
