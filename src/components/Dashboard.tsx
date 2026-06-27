import React, { useEffect, useState } from "react";
import { LayoutDashboard, Truck, Inbox, Sprout, CheckSquare, Droplets, Hourglass, Plus, ArrowRight, Activity, Bell, FileSpreadsheet, Sparkles } from "lucide-react";
import { DashboardMetrics, Vehicle, MaterialReceipt, Phase0ABatch, AuditLog } from "../types";

interface DashboardProps {
  metrics: DashboardMetrics;
  vehicles: Vehicle[];
  receipts: MaterialReceipt[];
  batches: Phase0ABatch[];
  logs: AuditLog[];
  supabaseStatus: any;
  onNavigate: (screen: string) => void;
  onQuickStartBatch: () => void;
}

export default function Dashboard({ metrics, vehicles, receipts, batches, logs, supabaseStatus, onNavigate, onQuickStartBatch }: DashboardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Today's active trucks count
  const activeTrucks = vehicles.filter(v => v.status !== "Departed");

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Dynamic Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-800 text-white rounded-[24px] p-6 shadow-md border border-slate-800/60 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2 text-brand-500 font-mono text-xs font-semibold tracking-widest uppercase">
            <span className="flex h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            Compost Manufacturing Plant MES
          </div>
          <h1 className="text-3xl font-display font-black tracking-tight">MushroomOS Portal</h1>
          <p className="text-slate-450 text-sm max-w-xl">
            Real-time control center for incoming Bagasse, moisture levels, lime titration calculators, and Phase 0A composting batches.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 font-mono text-slate-350 border-t md:border-t-0 md:border-l border-slate-700/60 pt-4 md:pt-0 md:pl-6 z-10">
          <span className="text-xs text-slate-500">SYSTEM TIMESTAMP (UTC)</span>
          <span className="text-xl font-bold text-white tracking-widest">
            {currentTime.toISOString().replace("T", " ").substring(0, 19)}
          </span>
          <span className="text-xs text-brand-550 font-semibold bg-brand-900/40 px-2 py-0.5 rounded border border-brand-800/50 mt-1">
            {supabaseStatus?.isConfigured ? "🟢 SUPABASE LIVE" : "⚪ LOCAL SYNC"}
          </span>
        </div>
      </div>

      {/* KPI Cards (Premium Claymorphism Style) */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Card 1 */}
        <div className="clay-card p-4 flex flex-col justify-between cursor-pointer">
          <div className="flex justify-between items-start text-slate-500 dark:text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Today's Trucks</span>
            <Truck className="h-5 w-5 text-blue-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-display text-slate-900 dark:text-white">{metrics.todaysTrucks}</div>
            <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500" />
              {activeTrucks.length} actively unloading
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="clay-card p-4 flex flex-col justify-between cursor-pointer">
          <div className="flex justify-between items-start text-slate-500 dark:text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Bagasse Received</span>
            <Inbox className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-display text-slate-900 dark:text-white">{metrics.receivedTodayTons} <span className="text-xs text-slate-500 font-normal">Tons</span></div>
            <p className="text-[10px] text-slate-400 mt-1">Incoming raw material</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="clay-card p-4 flex flex-col justify-between cursor-pointer">
          <div className="flex justify-between items-start text-slate-500 dark:text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Batches</span>
            <Sprout className="h-5 w-5 text-brand-600" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-display text-slate-900 dark:text-white">{metrics.activeBatches}</div>
            <p className="text-[10px] text-slate-400 mt-1">Phase 0A processing</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="clay-card p-4 flex flex-col justify-between cursor-pointer">
          <div className="flex justify-between items-start text-slate-500 dark:text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Completed</span>
            <CheckSquare className="h-5 w-5 text-brand-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-display text-slate-900 dark:text-white">{metrics.completedBatches}</div>
            <p className="text-[10px] text-slate-400 mt-1">Ready for Phase 1</p>
          </div>
        </div>

        {/* Card 5 */}
        <div className="clay-card p-4 flex flex-col justify-between cursor-pointer">
          <div className="flex justify-between items-start text-slate-500 dark:text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Moisture Checks</span>
            <Droplets className="h-5 w-5 text-cyan-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-display text-slate-900 dark:text-white">{metrics.pendingMoistureCheck}</div>
            <p className="text-[10px] text-slate-400 mt-1">Target range: 68-69%</p>
          </div>
        </div>

        {/* Card 6 */}
        <div className="clay-card p-4 flex flex-col justify-between cursor-pointer">
          <div className="flex justify-between items-start text-slate-500 dark:text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Heaps Resting</span>
            <Hourglass className="h-5 w-5 text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-display text-slate-900 dark:text-white">{metrics.restingCount}</div>
            <p className="text-[10px] text-slate-400 mt-1">Awaiting fermentation</p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <div className="clay-card p-6">
            <h2 className="text-base font-display font-black tracking-tight text-slate-800 dark:text-slate-250 mb-4">Quick Manufacturing Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => onNavigate("Module 1")}
                className="group relative bg-brand-50/50 dark:bg-emerald-950/20 hover:bg-brand-100/40 p-5 rounded-[20px] border border-brand-200/40 dark:border-emerald-800/20 text-left transition-all duration-200 hover:scale-[1.01] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.5)] cursor-pointer"
              >
                <div className="h-9 w-9 bg-brand-600 rounded-xl flex items-center justify-center text-white mb-3 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3)]">
                  <Truck className="h-5 w-5" />
                </div>
                <h3 className="font-extrabold text-sm text-slate-850 dark:text-slate-200 flex items-center gap-1">
                  Log Vehicle Arrival
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
                </h3>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">Digitize truck manifest, driver details & load weights.</p>
              </button>

              <button
                onClick={onQuickStartBatch}
                className="group relative bg-indigo-50/50 dark:bg-indigo-950/20 hover:bg-indigo-100/40 p-5 rounded-[20px] border border-indigo-200/40 dark:border-indigo-800/20 text-left transition-all duration-200 hover:scale-[1.01] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.5)] cursor-pointer"
              >
                <div className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white mb-3 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3)]">
                  <Sprout className="h-5 w-5" />
                </div>
                <h3 className="font-extrabold text-sm text-slate-850 dark:text-slate-200 flex items-center gap-1">
                  Start Phase 0A Batch
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
                </h3>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">Initiate a compost batch using old and new bagasse.</p>
              </button>

              <button
                onClick={() => onNavigate("Reports")}
                className="group relative bg-slate-100/40 dark:bg-slate-800/30 hover:bg-slate-100/60 p-5 rounded-[20px] border border-slate-200/50 dark:border-slate-700/30 text-left transition-all duration-200 hover:scale-[1.01] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.5)] cursor-pointer"
              >
                <div className="h-9 w-9 bg-slate-700 rounded-xl flex items-center justify-center text-white mb-3 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3)]">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <h3 className="font-extrabold text-sm text-slate-850 dark:text-slate-200 flex items-center gap-1">
                  Traceability Report
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
                </h3>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">Export compost production files & batch metrics.</p>
              </button>
            </div>
          </div>

          {/* Active Batch Timelines */}
          <div className="clay-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-display font-black tracking-tight text-slate-800 dark:text-slate-250">Active Phase 0A Batches</h2>
              <button onClick={() => onNavigate("Module 2")} className="text-xs text-brand-600 font-extrabold hover:underline cursor-pointer">
                View All Batches
              </button>
            </div>

            {batches.length === 0 ? (
              <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
                No active Phase 0A compost batches. Start a new batch to track compost preparation steps.
              </div>
            ) : (
              <div className="space-y-4">
                {batches.slice(0, 3).map((b) => (
                  <div key={b.id} className="border border-slate-200/60 dark:border-slate-800/40 rounded-2xl p-4 hover:border-brand-500/30 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
                      <div>
                        <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300">
                          {b.batchNumber}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 ml-2">Operator: {b.operatorName}</span>
                      </div>
                      <span className={`text-[10px] px-3 py-1 rounded-full font-bold self-start sm:self-auto uppercase tracking-wider clay-badge ${
                        b.status === "Completed" ? "bg-emerald-100 text-emerald-800 border-emerald-250" :
                        b.status === "Heap Formation" ? "bg-cyan-100 text-cyan-800 border-cyan-250" :
                        b.status === "Mixing & Wetting" ? "bg-blue-100 text-blue-800 border-blue-250 animate-pulse" :
                        "bg-amber-100 text-amber-800 border-amber-250"
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    {/* Progress Bar / Workflow Indicators */}
                    <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold text-slate-450 dark:text-slate-500">
                      <div className={`p-2 rounded-lg transition-all ${b.oldBagasseQuantityUsed ? 'bg-gradient-to-r from-emerald-600 to-green-500 text-white shadow-xs' : 'bg-slate-100/60 dark:bg-slate-800/40'}`}>
                        1. Old Bagasse Prep
                      </div>
                      <div className={`p-2 rounded-lg transition-all ${b.newBagasseQuantityUsed ? 'bg-gradient-to-r from-emerald-600 to-green-500 text-white shadow-xs' : 'bg-slate-100/60 dark:bg-slate-800/40'}`}>
                        2. New Bagasse
                      </div>
                      <div className={`p-2 rounded-lg transition-all ${b.moistureReading ? 'bg-gradient-to-r from-emerald-600 to-green-500 text-white shadow-xs' : 'bg-slate-100/60 dark:bg-slate-800/40'}`}>
                        3. Mix & Moisture
                      </div>
                      <div className={`p-2 rounded-lg transition-all ${b.status === "Completed" ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100/60 dark:bg-slate-800/40'}`}>
                        4. Heap Formation
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="mt-3.5 pt-3 border-t border-slate-150 dark:border-slate-800/30 flex justify-between items-center text-xs text-slate-500 dark:text-slate-405">
                      <div>
                        {b.oldBagasseQuantityUsed && <span>Old: {b.oldBagasseQuantityUsed} Tons</span>}
                        {b.newBagasseQuantityUsed && <span className="ml-3">New: {b.newBagasseQuantityUsed} Tons</span>}
                        {b.moistureReading && <span className="ml-3 text-brand-600 dark:text-brand-500 font-extrabold">Moisture: {b.moistureReading}%</span>}
                      </div>
                      <button
                        onClick={() => {
                          onNavigate("Module 2");
                        }}
                        className="text-brand-600 dark:text-brand-500 font-bold hover:underline cursor-pointer"
                      >
                        Resume Step
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Activity Logs & Alerts */}
        <div className="space-y-6">
          {/* Active Gate Entries */}
          <div className="clay-card p-6">
            <h2 className="text-base font-display font-black tracking-tight text-slate-800 dark:text-slate-250 mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5 text-slate-500" />
              Facility Yard Trucks
            </h2>
            {vehicles.filter(v => v.status !== "Departed").length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/20 rounded-xl text-center text-xs text-slate-400">
                All vehicles dispatched. Ready for new arrivals.
              </div>
            ) : (
              <div className="space-y-3">
                {vehicles.filter(v => v.status !== "Departed").map((v) => (
                  <div key={v.id} className="flex justify-between items-center p-3 rounded-xl bg-white/40 dark:bg-slate-950/30 border border-slate-200/60 dark:border-slate-800/40">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-205">{v.vehicleNumber}</span>
                        <span className="text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-400 px-1.5 py-0.5 rounded font-bold">{v.vehicleType}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-405">{v.supplierName}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">Entry: {v.arrivalTime}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider clay-badge ${
                      v.status === "Entered" ? "bg-amber-100 text-amber-800 border-amber-250" :
                      v.status === "Weighed" ? "bg-blue-100 text-blue-800 border-blue-250" :
                      "bg-purple-100 text-purple-800 border-purple-250 animate-pulse"
                    }`}>
                      {v.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Plant Notifications */}
          <div className="clay-card p-6">
            <h2 className="text-base font-display font-black tracking-tight text-slate-800 dark:text-slate-250 mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-brand-600" />
              Supervisor Alerts
            </h2>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/40 dark:border-amber-800/20 text-amber-900 dark:text-amber-300 rounded-xl flex items-start gap-2">
                <Bell className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-500" />
                <div>
                  <p className="font-bold">Moisture Target Calibration Alert</p>
                  <p className="text-slate-650 dark:text-slate-400 text-[11px] mt-1 leading-relaxed">Please ensure all moisture reading submissions include corresponding moisture meter photos showing raw screens.</p>
                </div>
              </div>
              <div className="p-3 bg-brand-50/50 dark:bg-emerald-950/20 border border-brand-200/40 dark:border-emerald-800/20 text-brand-900 dark:text-emerald-300 rounded-xl flex items-start gap-2">
                <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-brand-600 dark:text-brand-500" />
                <div>
                  <p className="font-bold">Supabase Sync Agent Active</p>
                  <p className="text-slate-655 dark:text-slate-400 text-[11px] mt-1 leading-relaxed">The automated database synchronization pipeline is monitoring the active SQLite/JSON filesystem cache.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="clay-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-display font-black tracking-tight text-slate-800 dark:text-slate-250">Recent Plant Activity</h2>
              <button onClick={() => onNavigate("Reports")} className="text-xs text-slate-500 hover:underline cursor-pointer">
                View Log
              </button>
            </div>
            <div className="space-y-4">
              {logs.slice(0, 4).map((l) => (
                <div key={l.id} className="relative pl-4 border-l-2 border-slate-200 dark:border-slate-800 text-xs">
                  <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <div className="flex justify-between items-center text-slate-500 dark:text-slate-405 text-[9px] font-bold uppercase tracking-wider">
                    <span>{l.username.toUpperCase()} ({l.role})</span>
                    <span>{l.timestamp.substring(11, 16)}</span>
                  </div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-1">{l.action.replace(/_/g, " ")}</p>
                  <p className="text-slate-500 dark:text-slate-405 text-[11px] mt-0.5">{l.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
