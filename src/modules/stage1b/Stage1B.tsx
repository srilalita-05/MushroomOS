import React, { useState } from "react";
import {
  Layers, Thermometer, Droplets, CheckCircle, CheckCircle2,
  AlertTriangle, Plus, Clock, ShieldAlert, FileText, Printer,
  ChevronRight, Activity, Beaker
} from "lucide-react";
import { Stage1BBatch } from "../../types/index";
import StepperProgress, { StepItem } from "../../components/shared/StepperProgress";
import StatusBadge from "../../components/shared/StatusBadge";
import SOPGateBanner from "../../components/shared/SOPGateBanner";
import PhotoCapture from "../../components/shared/PhotoCapture";

interface Stage1BProps {
  currentUser: any;
  // Conditioned bagasse batches (completed Stage 0D bunkers)
  conditionedBunkers: Array<{ id: string; name: string; batchNum: string }>;
  // Chicken manure batches from RawPreTreatment
  chickenBatches: Array<{ id: string; batchNumber: string; quantity: number }>;
  onAddLog: (action: string, module: string, details: string) => void;
}

const PRESET_PHOTOS = {
  beforeMixing: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
  afterMixing: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300",
  hopperOutput: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=300",
};

const STAGE_STEPS = [
  { id: 1, key: "selection",   label: "Batch Selection" },
  { id: 2, key: "mixing",      label: "Mixing (×2 Flips)" },
  { id: 3, key: "hopper",      label: "Hopper Pass" },
  { id: 4, key: "quality",     label: "Quality Check" },
  { id: 5, key: "complete",    label: "Complete" },
];

export default function Stage1B({ currentUser, conditionedBunkers, chickenBatches, onAddLog }: Stage1BProps) {
  // ── Batch list ────────────────────────────────────────────────────
  const [batches, setBatches] = useState<Stage1BBatch[]>([
    {
      id: "s1b_demo_1",
      batchNumber: "STG1B-2026-062601",
      conditionedBagasseBatchId: "B3",
      chickenMixBatchId: "cm_1",
      loaderUsed: "CAT-924K Loader",
      operatorName: "Rajesh Kumar",
      mixStart: "07:30",
      mixEnd: "09:00",
      flipCount: 2,
      hopperStart: "09:15",
      hopperEnd: "10:30",
      moistureReading: 73.5,
      temperatureReading: 44,
      moisturePassed: true,
      temperaturePassed: true,
      photos: { beforeMixing: PRESET_PHOTOS.beforeMixing, afterMixing: PRESET_PHOTOS.afterMixing, hopperOutput: PRESET_PHOTOS.hopperOutput },
      status: "Completed",
      createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    }
  ]);

  // ── Form state ────────────────────────────────────────────────────
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showForm, setShowForm] = useState(false);
  const [validationError, setValidationError] = useState("");

  // Step 1: Batch Selection
  const [selectedBagasse, setSelectedBagasse] = useState("");
  const [selectedChicken, setSelectedChicken] = useState("");

  // Step 2: Mixing
  const [loaderUsed, setLoaderUsed] = useState("CAT-924K Loader");
  const [operatorName, setOperatorName] = useState(currentUser?.name || "Rajesh Kumar");
  const [mixStart, setMixStart] = useState("07:00");
  const [mixEnd, setMixEnd] = useState("08:30");
  const [flipCount, setFlipCount] = useState(2);

  // Step 3: Hopper Pass
  const [hopperStart, setHopperStart] = useState("09:00");
  const [hopperEnd, setHopperEnd] = useState("10:00");

  // Step 4: Quality
  const [moistureReading, setMoistureReading] = useState<number>(73.0);
  const [temperatureReading, setTemperatureReading] = useState<number>(45.0);
  const [remarks, setRemarks] = useState("");
  const [photos, setPhotos] = useState({ beforeMixing: "", afterMixing: "", hopperOutput: "" });

  // ── Derived gate checks ───────────────────────────────────────────
  const moisturePassed = moistureReading >= 73;
  const temperaturePassed = temperatureReading < 50; // GAP 17
  const flipCountValid = flipCount === 2;

  const getStepStatus = (step: number): StepItem["status"] => {
    if (step < activeStep) return "completed";
    if (step === activeStep) return "active";
    return "locked";
  };

  const stepperItems: StepItem[] = STAGE_STEPS.map(s => ({
    id: s.id,
    label: s.label,
    status: showForm ? getStepStatus(s.id) : "locked",
  }));

  // ── Step navigation ───────────────────────────────────────────────
  const handleNextStep = () => {
    setValidationError("");

    if (activeStep === 1) {
      if (!selectedBagasse || !selectedChicken) {
        setValidationError("Select both a Conditioned Bagasse batch and a Chicken Manure Mix batch.");
        return;
      }
    }
    if (activeStep === 2) {
      if (!loaderUsed || !operatorName || !mixStart || !mixEnd) {
        setValidationError("Fill all mixing details.");
        return;
      }
      if (flipCount !== 2) {
        setValidationError("SOP requires exactly 2 loader flippings for Stage 1B.");
        return;
      }
    }
    if (activeStep === 3) {
      if (!hopperStart || !hopperEnd) {
        setValidationError("Hopper pass start and end times are required.");
        return;
      }
      if (!photos.beforeMixing || !photos.afterMixing || !photos.hopperOutput) {
        setValidationError("All 3 photos are mandatory: Before Mixing, After Mixing, and Hopper Output.");
        return;
      }
    }
    if (activeStep === 4) {
      if (!moisturePassed) {
        setValidationError(`Moisture ${moistureReading}% is below the 73% target. Add more water and retry hopper pass.`);
        return;
      }
      if (!temperaturePassed) {
        // GAP 17 enforcement
        setValidationError(`Temperature ${temperatureReading}°C exceeds 50°C limit. Material must cool below 50°C before Stage 1B can be completed.`);
        return;
      }
    }

    setActiveStep(prev => prev + 1);
  };

  // ── Complete batch ────────────────────────────────────────────────
  const handleComplete = () => {
    const batchNum = `STG1B-${new Date().toISOString().split("T")[0].replace(/-/g, "")}-0${batches.length + 1}`;
    const newBatch: Stage1BBatch = {
      id: "s1b_" + Date.now(),
      batchNumber: batchNum,
      conditionedBagasseBatchId: selectedBagasse,
      chickenMixBatchId: selectedChicken,
      loaderUsed,
      operatorName,
      mixStart,
      mixEnd,
      flipCount,
      hopperStart,
      hopperEnd,
      moistureReading,
      temperatureReading,
      moisturePassed,
      temperaturePassed,
      photos,
      status: "Completed",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      remarks,
    };

    setBatches(prev => [newBatch, ...prev]);
    onAddLog(
      "STAGE1B_COMPLETED",
      "Stage 1B — Conditioned Bagasse + CM",
      `Completed Stage 1B Batch ${batchNum}. Moisture: ${moistureReading}%, Temp: ${temperatureReading}°C, Flips: ${flipCount}.`
    );

    // Reset form
    setShowForm(false);
    setActiveStep(1);
    setSelectedBagasse(""); setSelectedChicken("");
    setMixStart("07:00"); setMixEnd("08:30");
    setFlipCount(2); setHopperStart("09:00"); setHopperEnd("10:00");
    setMoistureReading(73.0); setTemperatureReading(45.0);
    setPhotos({ beforeMixing: "", afterMixing: "", hopperOutput: "" });
    setRemarks("");
    alert(`✅ Stage 1B Batch ${batchNum} completed! Material is ready for Stage 1C-B Final Mixing.`);
  };

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">
            Operations › Stage 1B — Conditioned Bagasse + CM Mix
          </span>
          <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">
            Stage 1B: Conditioned Bagasse + Chicken Manure
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Add Chicken Manure (CM) Mix to conditioned bagasse. Perform 2 loader flippings + hopper pass.
            Target: Moisture ≥ 73%, Temperature &lt; 50°C.
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setActiveStep(1); }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-xs font-bold hover:bg-brand-700 shadow-xs self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" /> New Stage 1B Batch
          </button>
        )}
      </div>

      {/* SOP Info card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: <Layers className="h-5 w-5 text-indigo-600" />, label: "Loader Flippings", value: "Exactly 2", note: "SOP Requirement" },
          { icon: <Droplets className="h-5 w-5 text-blue-600" />, label: "Target Moisture", value: "≥ 73%", note: "After Hopper Pass" },
          { icon: <Thermometer className="h-5 w-5 text-red-500" />, label: "Max Temperature", value: "< 50°C", note: "GAP 17 — Hard Gate" },
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-xs">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">{kpi.icon}</div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold uppercase">{kpi.label}</div>
              <div className="text-lg font-black font-display text-slate-900">{kpi.value}</div>
              <div className="text-[10px] text-slate-400">{kpi.note}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Multi-step Form */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          {/* Stepper */}
          <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-slate-50">
            <StepperProgress steps={stepperItems} orientation="horizontal" size="sm" />
          </div>

          <div className="p-6">
            {validationError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-red-800">{validationError}</span>
              </div>
            )}

            {/* STEP 1: Batch Selection */}
            {activeStep === 1 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="h-7 w-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-black">1</div>
                  <h3 className="font-display font-black text-sm text-slate-900">Batch Selection</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                      Conditioned Bagasse Batch (Stage 0D Output)
                    </label>
                    <select
                      value={selectedBagasse}
                      onChange={e => setSelectedBagasse(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="">-- Select Conditioned Bagasse Batch --</option>
                      {conditionedBunkers.length > 0
                        ? conditionedBunkers.map(b => (
                          <option key={b.id} value={b.id}>{b.name} — {b.batchNum}</option>
                        ))
                        : (
                          <>
                            <option value="B3">Bunker B3 — PH0A-2026-062509 (Stage 0D Complete)</option>
                            <option value="B5">Bunker B5 — PH0A-2026-062404 (Stage 0D Complete)</option>
                          </>
                        )
                      }
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">Only batches that have completed Stage 0D conditioning are eligible.</p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                      Chicken Manure Mix Batch
                    </label>
                    <select
                      value={selectedChicken}
                      onChange={e => setSelectedChicken(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="">-- Select CM Mix Batch --</option>
                      {chickenBatches.length > 0
                        ? chickenBatches.map(b => (
                          <option key={b.id} value={b.id}>{b.batchNumber} ({b.quantity} Tons)</option>
                        ))
                        : (
                          <>
                            <option value="cm_1">BATCH-CM-20260626-01 (8.5 Tons)</option>
                            <option value="cm_2">BATCH-CM-20260625-02 (6.0 Tons)</option>
                          </>
                        )
                      }
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">Must be a completed CM + Gypsum + AS dry mix from Raw Pre-Treatment.</p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Mixing */}
            {activeStep === 2 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="h-7 w-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-black">2</div>
                  <h3 className="font-display font-black text-sm text-slate-900">Mixing — 2 Loader Flippings</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Loader / Equipment</label>
                    <select
                      value={loaderUsed}
                      onChange={e => setLoaderUsed(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-semibold text-slate-800"
                    >
                      {["CAT-924K Loader","VOLVO L60H","JCB-3DX Backhoe","Manitou MLT 735"].map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Operator</label>
                    <input type="text" value={operatorName} onChange={e => setOperatorName(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-semibold text-slate-800" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Mix Start</label>
                    <input type="time" value={mixStart} onChange={e => setMixStart(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-mono font-bold text-slate-800" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Mix End</label>
                    <input type="time" value={mixEnd} onChange={e => setMixEnd(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-mono font-bold text-slate-800" />
                  </div>
                </div>

                {/* SOP: Flip count must be exactly 2 */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <label className="block text-[10px] font-bold text-amber-800 uppercase mb-2">
                    Loader Flippings — SOP Requires Exactly 2
                  </label>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setFlipCount(Math.max(0, flipCount - 1))}
                      className="h-9 w-9 border-2 border-amber-300 rounded-lg font-black text-amber-800 hover:bg-amber-100 text-lg flex items-center justify-center">−</button>
                    <div className={`text-3xl font-black font-mono w-12 text-center ${flipCount === 2 ? "text-emerald-700" : "text-red-700"}`}>
                      {flipCount}
                    </div>
                    <button type="button" onClick={() => setFlipCount(Math.min(5, flipCount + 1))}
                      className="h-9 w-9 border-2 border-amber-300 rounded-lg font-black text-amber-800 hover:bg-amber-100 text-lg flex items-center justify-center">+</button>
                    {flipCount === 2
                      ? <span className="text-xs font-bold text-emerald-700 flex items-center gap-1"><CheckCircle className="h-4 w-4" />SOP Compliant</span>
                      : <span className="text-xs font-bold text-red-700 flex items-center gap-1"><AlertTriangle className="h-4 w-4" />Must be exactly 2</span>
                    }
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Hopper Pass + Photos */}
            {activeStep === 3 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="h-7 w-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-black">3</div>
                  <h3 className="font-display font-black text-sm text-slate-900">Hopper Pass with Full Water</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Hopper Start</label>
                    <input type="time" value={hopperStart} onChange={e => setHopperStart(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-mono font-bold text-slate-800" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Hopper End</label>
                    <input type="time" value={hopperEnd} onChange={e => setHopperEnd(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-mono font-bold text-slate-800" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <PhotoCapture
                    slotId="s1b-before"
                    label="Before Mixing"
                    value={photos.beforeMixing}
                    onChange={v => setPhotos(p => ({ ...p, beforeMixing: v }))}
                    onDelete={() => setPhotos(p => ({ ...p, beforeMixing: "" }))}
                    presetUrl={PRESET_PHOTOS.beforeMixing}
                  />
                  <PhotoCapture
                    slotId="s1b-after"
                    label="After Mixing"
                    value={photos.afterMixing}
                    onChange={v => setPhotos(p => ({ ...p, afterMixing: v }))}
                    onDelete={() => setPhotos(p => ({ ...p, afterMixing: "" }))}
                    presetUrl={PRESET_PHOTOS.afterMixing}
                  />
                  <PhotoCapture
                    slotId="s1b-hopper"
                    label="Hopper Output"
                    value={photos.hopperOutput}
                    onChange={v => setPhotos(p => ({ ...p, hopperOutput: v }))}
                    onDelete={() => setPhotos(p => ({ ...p, hopperOutput: "" }))}
                    presetUrl={PRESET_PHOTOS.hopperOutput}
                  />
                </div>
              </div>
            )}

            {/* STEP 4: Quality Check */}
            {activeStep === 4 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="h-7 w-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-black">4</div>
                  <h3 className="font-display font-black text-sm text-slate-900">Quality Check — Moisture & Temperature Gates</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Moisture */}
                  <div className={`p-4 rounded-xl border ${moisturePassed ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
                    <label className="block text-[10px] font-bold uppercase mb-1.5 text-slate-600">
                      Moisture Reading (%) — Target ≥ 73%
                    </label>
                    <input
                      type="number" step="0.1" min="0" max="100"
                      value={moistureReading}
                      onChange={e => setMoistureReading(parseFloat(e.target.value))}
                      className="w-full text-xl font-black font-mono border rounded-lg p-2.5 text-center focus:outline-none"
                    />
                    <div className={`mt-2 flex items-center gap-1.5 text-xs font-bold ${moisturePassed ? "text-emerald-700" : "text-red-700"}`}>
                      {moisturePassed ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                      {moisturePassed ? "PASSED — Moisture target achieved" : `FAILED — ${(73 - moistureReading).toFixed(1)}% below target. Re-run hopper with more water.`}
                    </div>
                  </div>

                  {/* Temperature — GAP 17 hard gate */}
                  <div className={`p-4 rounded-xl border ${temperaturePassed ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-300"}`}>
                    <label className="block text-[10px] font-bold uppercase mb-1.5 text-slate-600">
                      Temperature (°C) — Must be &lt; 50°C
                    </label>
                    <input
                      type="number" step="0.1" min="0" max="100"
                      value={temperatureReading}
                      onChange={e => setTemperatureReading(parseFloat(e.target.value))}
                      className="w-full text-xl font-black font-mono border rounded-lg p-2.5 text-center focus:outline-none"
                    />
                    <div className={`mt-2 flex items-center gap-1.5 text-xs font-bold ${temperaturePassed ? "text-emerald-700" : "text-red-700"}`}>
                      {temperaturePassed ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                      {temperaturePassed
                        ? "PASSED — Material temperature within safe range"
                        : `SOP GATE LOCKED — Temperature is ${temperatureReading}°C. Material must cool below 50°C before completion.`}
                    </div>
                    {!temperaturePassed && (
                      <div className="mt-2 p-2 bg-red-100 rounded-lg text-[10px] text-red-800 font-semibold">
                        ⚠️ Adding CM to overheated bagasse degrades microbial activity.
                        Allow passive cooling or increase ventilation. Do NOT proceed.
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Remarks / Observations</label>
                  <textarea
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    rows={2}
                    placeholder="Any observations, deviations, or notes..."
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 resize-none"
                  />
                </div>

                {/* Summary gate */}
                {!temperaturePassed && (
                  <SOPGateBanner
                    section="Stage 1B Quality Gate"
                    gates={[{ isLocked: true, reason: `Temperature ${temperatureReading}°C ≥ 50°C. SOP prohibits completion until material cools. (GAP 17)` }]}
                  />
                )}
              </div>
            )}

            {/* STEP 5: Complete */}
            {activeStep === 5 && (
              <div className="space-y-5 text-center">
                <div className="py-8">
                  <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-xl font-black text-slate-900">Ready to Complete Stage 1B</h3>
                  <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                    All SOP checks passed. Click Complete to finalize this batch and make it available for Stage 1C-B Final Mixing.
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3 max-w-sm mx-auto text-left">
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                      <div className="text-xs text-emerald-600 font-semibold">Moisture</div>
                      <div className="text-lg font-black text-emerald-800 font-mono">{moistureReading}%</div>
                    </div>
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                      <div className="text-xs text-emerald-600 font-semibold">Temp</div>
                      <div className="text-lg font-black text-emerald-800 font-mono">{temperatureReading}°C</div>
                    </div>
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                      <div className="text-xs text-emerald-600 font-semibold">Flips</div>
                      <div className="text-lg font-black text-emerald-800 font-mono">{flipCount}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex justify-between items-center pt-5 border-t border-slate-100 mt-5">
              <button
                onClick={() => {
                  if (activeStep === 1) { setShowForm(false); }
                  else setActiveStep(prev => prev - 1);
                }}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                {activeStep === 1 ? "Cancel" : "← Back"}
              </button>

              {activeStep < 5 ? (
                <button
                  onClick={handleNextStep}
                  className="flex items-center gap-1.5 px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  Next Step <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleComplete}
                  className="flex items-center gap-1.5 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Complete Stage 1B
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Batch History Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-500" />
            Stage 1B Batch History
          </h3>
          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
            {batches.length} batches
          </span>
        </div>

        {batches.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Layers className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-xs">No Stage 1B batches yet. Start a new batch above.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {batches.map(batch => (
              <div key={batch.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-black text-slate-900">{batch.batchNumber}</span>
                    <StatusBadge status={batch.status} />
                  </div>
                  <div className="text-xs text-slate-500">
                    Operator: {batch.operatorName} · Moisture: <span className="font-bold text-emerald-700">{batch.moistureReading}%</span> · Temp: <span className={`font-bold ${batch.temperaturePassed ? "text-emerald-700" : "text-red-700"}`}>{batch.temperatureReading}°C</span> · Flips: {batch.flipCount}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(batch.createdAt).toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {batch.moisturePassed && batch.temperaturePassed && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      ✓ Available for Final Mixing
                    </span>
                  )}
                  <button onClick={() => window.print()} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg">
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
