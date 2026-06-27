import React, { useState } from "react";
import { 
  GitBranch, Plus, Trash2, Edit3, Save, CheckCircle, 
  HelpCircle, Settings, Play, ShieldAlert, Cpu, Layers, ArrowRight
} from "lucide-react";

interface SOPStage {
  id: string;
  stageName: string;
  minHours: number;
  maxHours: number;
  targetTemperature: number; // in °C
  targetMoistureMin: number; // in %
  targetMoistureMax: number; // in %
  nextStageId: string;
  requiresSupervisorApproval: boolean;
}

interface WorkflowEngineProps {
  onAddLog: (action: string, module: string, details: string) => void;
}

export default function WorkflowEngine({ onAddLog }: WorkflowEngineProps) {
  // Database mock representation of editable SOP Templates (no hardcoded timings!)
  const [sopTemplates, setSopTemplates] = useState<SOPStage[]>([
    { id: "0A", stageName: "Stage 0A: Wetting & Heap Prep", minHours: 16, maxHours: 20, targetTemperature: 45, targetMoistureMin: 68, targetMoistureMax: 69, nextStageId: "0B", requiresSupervisorApproval: true },
    { id: "0B", stageName: "Stage 0B: 1st Bunker Conditioning", minHours: 48, maxHours: 60, targetTemperature: 58, targetMoistureMin: 68, targetMoistureMax: 70, nextStageId: "0C", requiresSupervisorApproval: true },
    { id: "0C", stageName: "Stage 0C: Reload Wetting", minHours: 4, maxHours: 8, targetTemperature: 55, targetMoistureMin: 68, targetMoistureMax: 71, nextStageId: "0D", requiresSupervisorApproval: false },
    { id: "0D", stageName: "Stage 0D: 2nd Bunker Conditioning", minHours: 40, maxHours: 50, targetTemperature: 58, targetMoistureMin: 70, targetMoistureMax: 72, nextStageId: "Tunnel", requiresSupervisorApproval: true },
    { id: "Tunnel", stageName: "Stage 1: Tunnel Composting", minHours: 142, maxHours: 162, targetTemperature: 60, targetMoistureMin: 73, targetMoistureMax: 75, nextStageId: "Finished", requiresSupervisorApproval: true }
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMinHours, setEditMinHours] = useState(24);
  const [editMaxHours, setEditMaxHours] = useState(48);
  const [editTemp, setEditTemp] = useState(58);
  const [editMoistMin, setEditMoistMin] = useState(68);
  const [editMoistMax, setEditMoistMax] = useState(70);
  const [editApproval, setEditApproval] = useState(true);

  // Form states for creating a custom custom SOP Stage
  const [newStageId, setNewStageId] = useState("");
  const [newStageName, setNewStageName] = useState("");
  const [newMinHours, setNewMinHours] = useState(24);
  const [newMaxHours, setNewMaxHours] = useState(48);
  const [newTemp, setNewTemp] = useState(58);
  const [newMoistMin, setNewMoistMin] = useState(68);
  const [newMoistMax, setNewMoistMax] = useState(70);
  const [newNextStage, setNewNextStage] = useState("");

  const handleEditSOP = (stage: SOPStage) => {
    setEditingId(stage.id);
    setEditMinHours(stage.minHours);
    setEditMaxHours(stage.maxHours);
    setEditTemp(stage.targetTemperature);
    setEditMoistMin(stage.targetMoistureMin);
    setEditMoistMax(stage.targetMoistureMax);
    setEditApproval(stage.requiresSupervisorApproval);
  };

  const handleSaveSOP = (id: string) => {
    setSopTemplates(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          minHours: editMinHours,
          maxHours: editMaxHours,
          targetTemperature: editTemp,
          targetMoistureMin: editMoistMin,
          targetMoistureMax: editMoistMax,
          requiresSupervisorApproval: editApproval
        };
      }
      return s;
    }));

    onAddLog(
      "SOP_UPDATE",
      "SOP Workflow Engine",
      `Altered SOP Stage ${id} criteria. Timings: ${editMinHours}-${editMaxHours}h, Temp target: ${editTemp}°C, Moisture: ${editMoistMin}-${editMoistMax}%.`
    );

    setEditingId(null);
    alert(`Success: SOP Template stage ${id} updated on cloud registers. New conditions applied across the facility workflow engine.`);
  };

  const handleCreateCustomSOP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageId || !newStageName) {
      alert("Please define the Stage ID code and full Stage Name.");
      return;
    }

    const custom: SOPStage = {
      id: newStageId.toUpperCase(),
      stageName: newStageName,
      minHours: newMinHours,
      maxHours: newMaxHours,
      targetTemperature: newTemp,
      targetMoistureMin: newMoistMin,
      targetMoistureMax: newMoistMax,
      nextStageId: newNextStage || "None",
      requiresSupervisorApproval: true
    };

    setSopTemplates(prev => [...prev, custom]);
    onAddLog(
      "CREATE_CUSTOM_SOP",
      "SOP Workflow Engine",
      `Injected custom facility SOP stage ${custom.id}: ${custom.stageName}.`
    );

    setNewStageId("");
    setNewStageName("");
    alert(`Success: SOP Node ${custom.id} registered into custom SOP Flow Templates.`);
  };

  const handleDeleteSOP = (id: string) => {
    if (confirm(`Are you sure you want to delete SOP Stage ${id}? All current running batches on this stage might freeze.`)) {
      setSopTemplates(prev => prev.filter(x => x.id !== id));
      onAddLog("DELETE_SOP_STAGE", "SOP Workflow Engine", `Removed SOP Stage ${id} template.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Governance &gt; Dynamic SOP Engine</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Enterprise Dynamic SOP Engine</h1>
        <p className="text-xs text-slate-500 mt-0.5">Define industrial process thresholds, min/max timer rules (Module 17), and lock condition rules. Changes propagate globally without code compile.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SOP Templates Table List */}
        <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-1.5">
              <GitBranch className="h-4.5 w-4.5 text-brand-600" />
              <span>Active Compost SOP Flow chart</span>
            </h3>
            <span className="text-xs font-mono font-bold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">GLOBAL CO. CONTEXT</span>
          </div>

          <div className="space-y-4">
            {sopTemplates.map((stage) => {
              const isEditing = editingId === stage.id;

              return (
                <div key={stage.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/20 space-y-3.5">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded bg-slate-900 text-white font-mono text-xs font-black flex items-center justify-center">
                        {stage.id}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900">{stage.stageName}</h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isEditing ? (
                        <button
                          onClick={() => handleSaveSOP(stage.id)}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[10px] flex items-center gap-0.5"
                        >
                          <Save className="h-3 w-3" />
                          <span>Save</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditSOP(stage)}
                            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded"
                            aria-label="Edit SOP"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSOP(stage.id)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                            aria-label="Delete SOP"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* SOP Parameters Form / Value displays */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase mb-0.5">Min/Max Timers</span>
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={editMinHours}
                            onChange={(e) => setEditMinHours(parseInt(e.target.value))}
                            className="w-12 p-1 border border-slate-200 rounded font-bold font-mono text-center text-[11px]"
                          />
                          <span>to</span>
                          <input
                            type="number"
                            value={editMaxHours}
                            onChange={(e) => setEditMaxHours(parseInt(e.target.value))}
                            className="w-12 p-1 border border-slate-200 rounded font-bold font-mono text-center text-[11px]"
                          />
                          <span>h</span>
                        </div>
                      ) : (
                        <span className="font-bold text-slate-800 font-mono">
                          {stage.minHours} to {stage.maxHours} Hours
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase mb-0.5">Target Temp</span>
                      {isEditing ? (
                        <div className="flex items-center gap-1 text-[11px]">
                          <input
                            type="number"
                            value={editTemp}
                            onChange={(e) => setEditTemp(parseInt(e.target.value))}
                            className="w-14 p-1 border border-slate-200 rounded font-bold font-mono text-center"
                          />
                          <span>°C</span>
                        </div>
                      ) : (
                        <span className="font-bold text-slate-800 font-mono">
                          &gt;= {stage.targetTemperature}°C
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase mb-0.5">Target Moisture</span>
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={editMoistMin}
                            onChange={(e) => setEditMoistMin(parseInt(e.target.value))}
                            className="w-10 p-1 border border-slate-200 rounded font-bold font-mono text-center text-[11px]"
                          />
                          <span>-</span>
                          <input
                            type="number"
                            value={editMoistMax}
                            onChange={(e) => setEditMoistMax(parseInt(e.target.value))}
                            className="w-10 p-1 border border-slate-200 rounded font-bold font-mono text-center text-[11px]"
                          />
                          <span>%</span>
                        </div>
                      ) : (
                        <span className="font-bold text-slate-800 font-mono">
                          {stage.targetMoistureMin}% - {stage.targetMoistureMax}%
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase mb-0.5">Next Step ID</span>
                      <span className="font-bold text-brand-700 font-mono flex items-center gap-1">
                        <ArrowRight className="h-3.5 w-3.5" /> {stage.nextStageId}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Create custom SOP Stage */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
          <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 mb-1">
            Configure Custom SOP Stage
          </h3>

          <form onSubmit={handleCreateCustomSOP} className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Stage Code</label>
                <input
                  type="text"
                  placeholder="0E"
                  value={newStageId}
                  onChange={(e) => setNewStageId(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono font-bold uppercase text-slate-800 focus:outline-brand-500"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Stage Name</label>
                <input
                  type="text"
                  placeholder="e.g. Inoculation turn"
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Min Hours Limit</label>
                <input
                  type="number"
                  value={newMinHours}
                  onChange={(e) => setNewMinHours(parseInt(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Max Hours Limit</label>
                <input
                  type="number"
                  value={newMaxHours}
                  onChange={(e) => setNewMaxHours(parseInt(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Temp target (°C)</label>
                <input
                  type="number"
                  value={newTemp}
                  onChange={(e) => setNewTemp(parseInt(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Moist Min (%)</label>
                <input
                  type="number"
                  value={newMoistMin}
                  onChange={(e) => setNewMoistMin(parseInt(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Moist Max (%)</label>
                <input
                  type="number"
                  value={newMoistMax}
                  onChange={(e) => setNewMoistMax(parseInt(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-1.5 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Next Downstream Stage Code</label>
              <input
                type="text"
                placeholder="e.g. Tunnel"
                value={newNextStage}
                onChange={(e) => setNewNextStage(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 font-mono uppercase text-slate-850"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-lg text-xs"
            >
              Add Flow Rule Template
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
