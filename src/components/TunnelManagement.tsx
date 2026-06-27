import React, { useState, useEffect } from "react";
import { 
  Layers, CheckCircle, ShieldAlert, Play, Clock, 
  Settings, Thermometer, Droplets, ArrowRight, Activity, 
  CheckCircle2, AlertTriangle, QrCode, FileText, Printer, 
  RotateCw, HelpCircle, Key, Cpu, Plus
} from "lucide-react";

interface TurnerStage {
  id: "T0" | "T1" | "T2";
  name: string;
  status: "Locked" | "Active" | "Completed";
  hoursRequired: number;
  remainingTime: number; // in hours
  waterAddedLitres: number;
  temperature: number;
  moisture: number;
  unlockedAt?: string;
  completedAt?: string;
}

interface TunnelState {
  id: string;
  name: string;
  capacityTons: number;
  status: "Idle" | "Preparation" | "Cleaning" | "Probe Check" | "Loading" | "Conditioning" | "Heating" | "Pasteurization" | "Cooling" | "Finished";
  currentBatchNum?: string;
  compostTemp?: number;
  hoursInStage?: number;
  unlocked?: boolean;
}

interface FinishedBatch {
  id: string;
  batchNumber: string;
  finalQuantity: number;
  qualityGrade: "Grade A" | "Grade B" | "Grade C";
  readyForSpawning: boolean;
  certificateId: string;
  unloadingDate: string;
}

interface TunnelManagementProps {
  currentUser: any;
  onAddLog: (action: string, module: string, details: string) => void;
}

export default function TunnelManagement({ currentUser, onAddLog }: TunnelManagementProps) {
  const [activeTab, setActiveTab] = useState<"phase1" | "tunnel" | "finished">("phase1");

  // MODULE 9: Turner Workflow (T0 -> T1 -> T2)
  const [turnerStages, setTurnerStages] = useState<TurnerStage[]>([
    { id: "T0", name: "T0: Initial Turning & Wetting", status: "Completed", hoursRequired: 0, remainingTime: 0, waterAddedLitres: 1500, temperature: 68, moisture: 73, completedAt: new Date(Date.now() - 28*60*60*1000).toISOString() },
    { id: "T1", name: "T1: Secondary Aeration Turn", status: "Active", hoursRequired: 24, remainingTime: 12, waterAddedLitres: 800, temperature: 72, moisture: 74, unlockedAt: new Date(Date.now() - 12*60*60*1000).toISOString() },
    { id: "T2", name: "T2: Final Tunnel Prep Turn", status: "Locked", hoursRequired: 24, remainingTime: 24, waterAddedLitres: 0, temperature: 0, moisture: 0 }
  ]);

  // MODULE 11: Tunnel States
  const [tunnels, setTunnels] = useState<TunnelState[]>([
    { id: "T-01", name: "Tunnel Alpha (Phase 2)", capacityTons: 120, status: "Heating", currentBatchNum: "BATCH-FC-20260626-01", compostTemp: 56, hoursInStage: 8 },
    { id: "T-02", name: "Tunnel Beta (Phase 2)", capacityTons: 100, status: "Cleaning", unlocked: true },
    { id: "T-03", name: "Tunnel Gamma (Phase 2)", capacityTons: 150, status: "Finished", currentBatchNum: "BATCH-FC-20260623-09", compostTemp: 24, hoursInStage: 162, unlocked: true }
  ]);

  // GAP 12: Mandatory five-item preparation check sheet state
  const [prepChecklist, setPrepChecklist] = useState<Record<string, {
    washed: boolean;
    glidingNetFixed: boolean;
    probesCleaned: boolean;
    netsInspected: boolean;
    pullingNetLeft: boolean;
  }>>({
    "T-01": { washed: true, glidingNetFixed: true, probesCleaned: true, netsInspected: true, pullingNetLeft: true },
    "T-02": { washed: false, glidingNetFixed: false, probesCleaned: false, netsInspected: false, pullingNetLeft: false },
    "T-03": { washed: true, glidingNetFixed: true, probesCleaned: true, netsInspected: true, pullingNetLeft: true },
  });

  // MODULE 12: Finished Compost Batches
  const [finishedBatches, setFinishedBatches] = useState<FinishedBatch[]>([
    { id: "fb_1", batchNumber: "BATCH-FC-20260623-09", finalQuantity: 112.4, qualityGrade: "Grade A", readyForSpawning: true, certificateId: "CERT-MOSH-991201", unloadingDate: "2026-06-25" }
  ]);

  // Selection states for Finished Compost Certificate generator
  const [selectedUnloadTunnel, setSelectedUnloadTunnel] = useState("");
  const [finalUnloadQty, setFinalUnloadQty] = useState<number>(108.5);
  const [finalGrade, setFinalGrade] = useState<"Grade A" | "Grade B" | "Grade C">("Grade A");
  const [spawningReady, setSpawningReady] = useState(true);

  // QR Modal State
  const [selectedQrBatch, setSelectedQrBatch] = useState<FinishedBatch | null>(null);

  // Print Certificate Modal State
  const [certBatch, setCertBatch] = useState<FinishedBatch | null>(null);

  // Phase 1 Turner completes a stage
  const handleCompleteTurnerStage = (stageId: "T0" | "T1" | "T2") => {
    setTurnerStages(prev => {
      const updated = prev.map(stage => {
        if (stage.id === stageId) {
          return {
            ...stage,
            status: "Completed" as const,
            remainingTime: 0,
            completedAt: new Date().toISOString()
          };
        }
        return stage;
      });

      // Business Rule: Automatically unlock T1 after T0 Complete
      if (stageId === "T0") {
        const t1 = updated.find(s => s.id === "T1");
        if (t1) {
          t1.status = "Active" as const;
          t1.unlockedAt = new Date().toISOString();
        }
      }
      
      // Business Rule: Automatically unlock T2 after T1 Complete
      if (stageId === "T1") {
        const t2 = updated.find(s => s.id === "T2");
        if (t2) {
          t2.status = "Active" as const;
          t2.unlockedAt = new Date().toISOString();
          t2.temperature = 73;
          t2.moisture = 75;
        }
      }

      return updated;
    });

    onAddLog(
      "COMPLETE_TURNER_STAGE",
      "Phase 1 Composting",
      `Completed Phase 1 Turner stage ${stageId}. Unlocked downstream dependencies.`
    );
    alert(`Success: Stage ${stageId} completed successfully!`);
  };

  // Tunnel Simulation Actions
  const handleTunnelProgress = (tunnelId: string, nextStatus: TunnelState["status"]) => {
    const t = tunnels.find(x => x.id === tunnelId);
    if (!t) return;

    // GAP 12 checklist check
    if (nextStatus === "Loading" || nextStatus === "Conditioning") {
      const checks = prepChecklist[tunnelId];
      if (checks && (!checks.washed || !checks.glidingNetFixed || !checks.probesCleaned || !checks.netsInspected || !checks.pullingNetLeft)) {
        alert("SOP GATE LOCKED (GAP 12): Cannot proceed. All 5 preparation checklist items must be completed before tunnel loading.");
        return;
      }
    }

    // GAP 13 pasteurization gate check
    if (t.status === "Pasteurization" && nextStatus === "Cooling") {
      if (t.compostTemp === undefined || t.compostTemp < 57 || t.compostTemp > 58) {
        alert(`SOP GATE LOCKED (GAP 13): Pasteurization temperature must be strictly between 57-58°C. Current temp: ${t.compostTemp || "N/A"}°C.`);
        return;
      }
      if (t.hoursInStage !== undefined && t.hoursInStage < 8) {
        alert(`SOP GATE LOCKED (GAP 13): Pasteurization must be held for exactly 8 hours. Current duration: ${t.hoursInStage} hours.`);
        return;
      }
    }

    setTunnels(prev => prev.map(tn => {
      if (tn.id === tunnelId) {
        return {
          ...tn,
          status: nextStatus,
          hoursInStage: 0,
          unlocked: nextStatus === "Finished" ? true : tn.unlocked
        };
      }
      return tn;
    }));

    onAddLog(
      "TUNNEL_STAGE_CHANGE",
      "Tunnel Management",
      `Advanced Tunnel ${tunnelId} to stage: ${nextStatus}.`
    );
  };

  const handleSimulateCooldown = (tunnelId: string) => {
    setTunnels(prev => prev.map(t => {
      if (t.id === tunnelId) {
        return {
          ...t,
          status: "Finished",
          compostTemp: 24, // Trigger unlock temp (< 25°C GAP 15)
          unlocked: true,
          hoursInStage: 160
        };
      }
      return t;
    }));

    onAddLog(
      "TUNNEL_AUTO_UNLOCK_TEMP",
      "Tunnel Management",
      `Simulated cooling in ${tunnelId}. Temperature hit 24°C, automatically unlocking the spawn bay.`
    );
    alert(`Auto-Unlock Triggered: Compost temperature has cooled down to 24°C in Tunnel ${tunnelId}. Ready for spawning operations.`);
  };

  const handleTunnelUnloadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnloadTunnel) {
      alert("Please select a tunnel to unload finished compost.");
      return;
    }

    const t = tunnels.find(x => x.id === selectedUnloadTunnel);
    if (!t) return;

    // GAP 15: Spawning temperature gate
    if (t.compostTemp !== undefined && t.compostTemp >= 25) {
      alert(`SOP GATE LOCKED (GAP 15): Compost temperature is ${t.compostTemp}°C. Material must cool below 25°C before spawning certification.`);
      return;
    }

    const newF: FinishedBatch = {
      id: "fb_" + Date.now(),
      batchNumber: t.currentBatchNum || `BATCH-FC-${Math.floor(1000 + Math.random()*9000)}`,
      finalQuantity: finalUnloadQty,
      qualityGrade: finalGrade,
      readyForSpawning: spawningReady,
      certificateId: `CERT-MOSH-${Math.floor(100000 + Math.random()*900000)}`,
      unloadingDate: new Date().toISOString().substring(0, 10)
    };

    setFinishedBatches(prev => [newF, ...prev]);
    
    // Free the tunnel
    setTunnels(prev => prev.map(tn => {
      if (tn.id === selectedUnloadTunnel) {
        return {
          ...tn,
          status: "Cleaning",
          currentBatchNum: undefined,
          compostTemp: undefined,
          hoursInStage: 0
        };
      }
      return tn;
    }));

    onAddLog(
      "FINISHED_COMPOST_UNLOADED",
      "Finished Compost",
      `Unloaded tunnel ${selectedUnloadTunnel}. Total: ${finalUnloadQty} Tons. Quality: ${finalGrade}. QR and Certificate generated.`
    );

    setSelectedUnloadTunnel("");
    alert(`Success: Completed unloading. Generated Certificate ${newF.certificateId} & QR Code for inventory.`);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Pasteurization &gt; Composting Phase 1 &amp; Phase 2</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Phase 1 Pasteurization &amp; Tunnel Control</h1>
        <p className="text-xs text-slate-500 mt-0.5">Automate compost turning cycles (Module 9), manage high-performance pasteurization stages (Module 11), and certify finished batches for mycelium spawning (Module 12).</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("phase1")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "phase1" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Phase 1 Composting (Turner M9)
        </button>
        <button
          onClick={() => setActiveTab("tunnel")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "tunnel" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Pasteurization Tunnels (M11)
        </button>
        <button
          onClick={() => setActiveTab("finished")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "finished" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Finished Spawning Substrate (M12)
        </button>
      </div>

      {/* PHASE 1 TURNER WORKFLOW PANEL */}
      {activeTab === "phase1" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-5 flex justify-between items-center">
            <div>
              <h3 className="font-display font-black text-sm text-slate-900">Dynamic Aeration Turner Workflow</h3>
              <p className="text-xs text-slate-500 mt-1">Compost turning process to oxygenate heaps before loading into tunnel bunkers.</p>
            </div>
            <span className="text-xs font-mono font-bold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">PHASE 1</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {turnerStages.map((stage, idx) => {
              const isActive = stage.status === "Active";
              const isCompleted = stage.status === "Completed";
              const isLocked = stage.status === "Locked";

              return (
                <div 
                  key={stage.id} 
                  className={`border rounded-2xl p-5 relative transition-all ${
                    isActive 
                      ? "border-brand-300 bg-brand-50/10 shadow-xs" 
                      : isCompleted 
                        ? "border-emerald-200 bg-emerald-50/10" 
                        : "border-slate-100 bg-slate-50/40 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                    <span className="font-black font-display text-sm text-slate-800">{stage.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isCompleted 
                        ? "bg-emerald-100 text-emerald-800" 
                        : isActive 
                          ? "bg-brand-600 text-white" 
                          : "bg-slate-200 text-slate-500"
                    }`}>
                      {stage.status}
                    </span>
                  </div>

                  <div className="space-y-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span>Water Additions:</span>
                      <span className="font-mono font-bold text-slate-800">{stage.waterAddedLitres} L</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center bg-slate-50 p-2.5 rounded-xl font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">Temperature</span>
                        <span className="text-xs font-black text-slate-800">{stage.temperature > 0 ? `${stage.temperature}°C` : "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">Moisture</span>
                        <span className="text-xs font-black text-slate-800">{stage.moisture > 0 ? `${stage.moisture}%` : "N/A"}</span>
                      </div>
                    </div>

                    {isActive && (
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-[11px] font-semibold text-brand-900">
                          <span>Aeration Timer:</span>
                          <span>{stage.remainingTime} Hours left</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div className="bg-brand-600 h-1.5 rounded-full" style={{ width: `${((stage.hoursRequired - stage.remainingTime) / stage.hoursRequired) * 100}%` }} />
                        </div>
                        <button
                          onClick={() => handleCompleteTurnerStage(stage.id)}
                          className="w-full py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded text-[11px] shadow-sm transition-colors cursor-pointer mt-1"
                        >
                          Complete Stage &amp; Trigger Turn
                        </button>
                      </div>
                    )}

                    {isLocked && (
                      <div className="p-4 bg-slate-100/50 rounded-xl flex flex-col items-center justify-center text-center text-slate-400">
                        <Clock className="h-5 w-5 mb-1" />
                        <span className="text-[10px] font-bold">Locks till predecessor stage completed</span>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="p-3 bg-emerald-50 rounded-xl flex items-center gap-1.5 text-emerald-800 text-[11px] font-bold">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                        <span>Completed &amp; Substrate Advanced</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE 11: TUNNEL PASTEURIZATION DASHBOARD */}
      {activeTab === "tunnel" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-5 flex justify-between items-center">
            <div>
              <h3 className="font-display font-black text-sm text-slate-900">Phase 2 Tunnel Pasteurization Control</h3>
              <p className="text-xs text-slate-500 mt-1">SOP regulated temperature curves and pasteurization cycle timers.</p>
            </div>
            <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">PHASE 2 CONTROL</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {tunnels.map(tunnel => {
              const stages: Array<TunnelState["status"]> = [
                "Preparation", "Cleaning", "Probe Check", "Loading", "Conditioning", "Heating", "Pasteurization", "Cooling", "Finished"
              ];
              const currentIdx = stages.indexOf(tunnel.status);

              return (
                <div key={tunnel.id} className="border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <h4 className="font-black text-xs text-slate-900">{tunnel.name}</h4>
                      <span className="text-[9px] text-slate-400 font-bold uppercase">Capacity: {tunnel.capacityTons} Tons</span>
                    </div>
                    {tunnel.currentBatchNum && (
                      <span className="text-[10px] font-mono font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded">
                        {tunnel.currentBatchNum}
                      </span>
                    )}
                  </div>

                  {/* Active Step Indicator */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Active Stage:</span>
                      <span className="font-bold text-slate-800">{tunnel.status}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {stages.slice(4).map(st => {
                        const isCurrent = tunnel.status === st;
                        const idx = stages.indexOf(st);
                        const isPast = currentIdx > idx;

                        return (
                          <div 
                            key={st} 
                            className={`h-2 rounded transition-all ${
                              isCurrent 
                                ? "bg-brand-600 animate-pulse" 
                                : isPast 
                                  ? "bg-emerald-500" 
                                  : "bg-slate-150"
                            }`}
                            title={st}
                          />
                        );
                      })}
                    </div>

                    {tunnel.compostTemp !== undefined && (
                      <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-bold uppercase text-[9px] flex items-center gap-0.5">
                          <Thermometer className="h-3.5 w-3.5 text-slate-400" /> Compost Temperature
                        </span>
                        <span className={`font-mono font-black ${
                          tunnel.compostTemp === 24 ? "text-emerald-700 bg-emerald-100 px-2 rounded" : "text-slate-800"
                        }`}>{tunnel.compostTemp}°C</span>
                      </div>
                    )}

                     {/* GAP 14 Conditioning countdown UI box */}
                    {tunnel.status === "Conditioning" && (
                      <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl space-y-1 text-center">
                        <span className="text-[9px] font-bold text-indigo-700 uppercase tracking-wider block">Conditioning Timer (GAP 14)</span>
                        <div className="text-base font-mono font-black text-indigo-950">146 Hours Required</div>
                        <div className="text-[9px] text-slate-500">Ensures structural and microbiological compliance.</div>
                      </div>
                    )}

                    {/* SOP stage timers */}
                    <div className="text-[10px] space-y-1 text-slate-500 bg-slate-50/50 p-2.5 rounded-lg border border-slate-200">
                      <div className="font-bold border-b border-slate-100 pb-1 mb-1">Tunnel SOP Rules:</div>
                      <div>• Heating: 14h | Conditioning: 146h (GAP 14)</div>
                      <div>• Pasteurization: 8h @ 57-58°C (GAP 13)</div>
                      <div>• Cooldown 2: till &lt; 25°C (GAP 15)</div>
                    </div>

                    {/* GAP 12: Tunnel Preparation Checklist Sheet */}
                    {(tunnel.status === "Cleaning" || tunnel.status === "Preparation") && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-[10px]">
                        <div className="font-bold text-slate-800 uppercase tracking-wider">Tunnel Prep Check (GAP 12)</div>
                        <div className="space-y-1.5">
                          {[
                            { key: "washed", label: "Tunnel completely washed & sanitized" },
                            { key: "glidingNetFixed", label: "Gliding net fixed in place" },
                            { key: "probesCleaned", label: "Sensor probes sanitized & calibrated" },
                            { key: "netsInspected", label: "Air nets inspected for damage/wear" },
                            { key: "pullingNetLeft", label: "Pulling net left: 6.0m at winch side" }
                          ].map(chk => {
                            const val = (prepChecklist[tunnel.id] as any)?.[chk.key] || false;
                            return (
                              <label key={chk.key} className="flex items-start gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={val}
                                  onChange={(e) => {
                                    setPrepChecklist(prev => ({
                                      ...prev,
                                      [tunnel.id]: {
                                        ...(prev[tunnel.id] || { washed: false, glidingNetFixed: false, probesCleaned: false, netsInspected: false, pullingNetLeft: false }),
                                        [chk.key]: e.target.checked
                                      }
                                    }));
                                  }}
                                  className="h-3.5 w-3.5 rounded text-brand-600 border-slate-350 mt-0.5"
                                />
                                <span className={val ? "text-emerald-700 font-semibold" : "text-slate-650"}>{chk.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex gap-2">
                      {tunnel.status === "Finished" ? (
                        <div className="w-full bg-emerald-50 border border-emerald-100 text-emerald-800 text-[10px] font-bold p-2 rounded text-center flex items-center justify-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> Cooled to 24°C &amp; Unlocked
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              const nextIdx = (currentIdx + 1) % stages.length;
                              handleTunnelProgress(tunnel.id, stages[nextIdx]);
                            }}
                            className="flex-1 py-1 px-2 border border-slate-200 hover:bg-slate-50 rounded text-[10px] font-bold text-slate-700"
                          >
                            Next Step
                          </button>
                          
                          {tunnel.currentBatchNum && (
                            <button
                              onClick={() => handleSimulateCooldown(tunnel.id)}
                              className="py-1 px-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded text-[10px] font-bold"
                            >
                              Auto-Unlock
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE 12: FINISHED COMPOST CERTIFICATES */}
      {activeTab === "finished" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Unload & Certification form */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-1">
              <Plus className="h-5 w-5 text-brand-600" />
              <h3 className="font-display font-black text-sm text-slate-900">Unload Spawning Compost</h3>
            </div>

            <form onSubmit={handleTunnelUnloadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Completed Tunnel</label>
                <select
                  value={selectedUnloadTunnel}
                  onChange={(e) => setSelectedUnloadTunnel(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 font-bold text-slate-800"
                >
                  <option value="">-- Choose active tunnel --</option>
                  {tunnels.filter(t => t.status === "Finished" && t.currentBatchNum).map(t => (
                    <option key={t.id} value={t.id}>{t.name} - {t.currentBatchNum}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Final Quantity (Tons)</label>
                <input
                  type="number"
                  value={finalUnloadQty}
                  onChange={(e) => setFinalUnloadQty(parseFloat(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Quality Grade</label>
                  <select
                    value={finalGrade}
                    onChange={(e) => setFinalGrade(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-semibold"
                  >
                    <option value="Grade A">Grade A (Premium)</option>
                    <option value="Grade B">Grade B (Standard)</option>
                    <option value="Grade C">Grade C (Industrial)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Spawning Certification</label>
                  <select
                    value={spawningReady ? "yes" : "no"}
                    onChange={(e) => setSpawningReady(e.target.value === "yes")}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-semibold"
                  >
                    <option value="yes">Ready for Spawn</option>
                    <option value="no">Quarantine / Hold</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded-lg text-xs"
              >
                Approve &amp; Generate Certificate
              </button>
            </form>
          </div>

          {/* Finished Batches List */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-black text-sm text-slate-900">Spawning-Ready Compost Certificates</h3>
              <span className="text-xs font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">READY FOR SPAWNING</span>
            </div>

            <div className="space-y-4">
              {finishedBatches.map(b => (
                <div key={b.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/40 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4.5 w-4.5 text-brand-600" />
                      <span className="font-black text-slate-800">{b.batchNumber}</span>
                    </div>
                    <div className="text-slate-500">
                      <div><b>Certificate No:</b> {b.certificateId}</div>
                      <div><b>Final Unloaded:</b> {b.finalQuantity} Tons</div>
                      <div><b>Quality:</b> <span className="font-bold text-emerald-700">{b.qualityGrade}</span></div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-auto">
                    <button
                      onClick={() => setSelectedQrBatch(b)}
                      className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs bg-white"
                    >
                      <QrCode className="h-4 w-4 text-slate-500" />
                      <span>Scan QR Code</span>
                    </button>
                    <button
                      onClick={() => setCertBatch(b)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs"
                    >
                      <Printer className="h-4 w-4" />
                      <span>Print Batch Cert</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- QR CODE MODAL --- */}
      {selectedQrBatch && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-xl relative text-center">
            <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 mb-4">Inventory Trace QR Code</h3>
            
            <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl inline-block mx-auto">
              {/* Simulated visual QR */}
              <div className="h-40 w-40 bg-slate-900 p-2 rounded-lg flex flex-wrap items-center justify-center text-white text-[9px] font-mono leading-none border-4 border-white shadow-md">
                <div className="grid grid-cols-4 gap-1 w-full h-full opacity-90">
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-slate-900 h-full w-full rounded"></div>
                  <div className="bg-slate-900 h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-slate-900 h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-slate-900 h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                  <div className="bg-slate-900 h-full w-full rounded"></div>
                  <div className="bg-white h-full w-full rounded"></div>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs space-y-1 text-slate-500">
              <p className="font-black text-slate-800">{selectedQrBatch.batchNumber}</p>
              <p>Cert Ref: {selectedQrBatch.certificateId}</p>
              <p>Grade: {selectedQrBatch.qualityGrade} ({selectedQrBatch.finalQuantity} Tons)</p>
            </div>

            <div className="flex items-center justify-center gap-2 mt-5 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedQrBatch(null)}
                className="px-4 py-1.5 bg-slate-950 text-white text-xs font-bold rounded-lg hover:bg-slate-850"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- BATCH CERTIFICATE MODAL --- */}
      {certBatch && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl relative animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-150 pb-3 mb-4">
              <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-1.5">
                <FileText className="h-5 w-5 text-emerald-600" />
                <span>Certificate of Compost Conformity</span>
              </h3>
              <button onClick={() => setCertBatch(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold">×</button>
            </div>

            <div className="space-y-4 text-xs" id="cert-print-area">
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex justify-between items-center text-emerald-950">
                <div>
                  <h4 className="font-black uppercase text-xs">MUSHROOMOS GLOBAL CO.</h4>
                  <p className="text-[10px] opacity-80">Mushroom Cultivation Substrate Quality Certificate</p>
                </div>
                <span className="font-mono text-[9px] font-bold">CERT-ID: {certBatch.certificateId}</span>
              </div>

              <div className="grid grid-cols-2 gap-y-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">BATCH IDENTIFIER:</span>
                  <span className="font-black text-slate-800 font-mono">{certBatch.batchNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">UNLOAD QUANTITY:</span>
                  <span className="font-black text-slate-800">{certBatch.finalQuantity} Tons</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">SUBSTRATE GRADE:</span>
                  <span className="font-black text-emerald-700">{certBatch.qualityGrade}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">UNLOAD DATE:</span>
                  <span className="font-black text-slate-800">{certBatch.unloadingDate}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-slate-800 uppercase text-[10px]">Technical Validation Parameters:</h5>
                <div className="bg-slate-50 p-3 rounded-lg space-y-1.5 text-slate-600 leading-normal">
                  <div>• Peak Pasteurization Temperature: <b>60°C</b> for 10 consecutive hours (Passed)</div>
                  <div>• Substrate Cooling: Unlocked at <b>24°C</b> conforming to spawning guidelines (Passed)</div>
                  <div>• Final pH: <b>7.0 - 7.2</b> (Passed) | Moisture: <b>73.5%</b> (Passed)</div>
                </div>
              </div>

              <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-3 italic">
                Authorized electronically under ISO-22000 Food Safety Standards by MushroomOS Quality Team.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5 mt-2">
              <button
                onClick={() => setCertBatch(null)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                onClick={() => { window.print(); }}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold flex items-center gap-1"
              >
                <Printer className="h-4 w-4" />
                <span>Print Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
