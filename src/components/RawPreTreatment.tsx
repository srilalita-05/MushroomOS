import React, { useState, useEffect } from "react";
import { 
  Sprout, Plus, CheckCircle, AlertTriangle, Play, Clock, 
  Droplets, RefreshCw, Layers, Sparkles, User, Truck, 
  ArrowRight, ShieldCheck, Zap
} from "lucide-react";

interface ChickenMixBatch {
  id: string;
  batchNumber: string;
  supplier: string;
  vehicle: string;
  driver: string;
  quantity: number;
  gypsumQuantity: number;
  ammoniumSulphate: number;
  rotavatorUsed: string;
  mixingOperator: string;
  mixStart: string;
  mixEnd: string;
  status: "Completed";
  createdAt: string;
}

interface PaddyReadyBatch {
  id: string;
  batchNumber: string;
  ecMeterReading: number;
  waterEcPassed: boolean;
  phReading: number;
  phPassed: boolean;
  platformTransferDone: boolean;
  pileFormationDone: boolean;
  restTimerEnd: string;
  status: "Resting" | "Completed";
  createdAt: string;
}

interface FinalCompostBatch {
  id: string;
  batchNumber: string;
  bagasseBatchId: string;
  chickenBatchId: string;
  paddyBatchId: string;
  loader: string;
  operator: string;
  mixStart: string;
  mixEnd: string;
  waterAdded: number;
  moistureReading: number;
  status: "Completed";
  createdAt: string;
}

interface RawPreTreatmentProps {
  currentUser: any;
  onAddLog: (action: string, module: string, details: string) => void;
}

export default function RawPreTreatment({ currentUser, onAddLog }: RawPreTreatmentProps) {
  const [activeTab, setActiveTab] = useState<"chicken" | "paddy" | "final">("chicken");

  // Mock databases of created pre-treatment batches
  const [chickenBatches, setChickenBatches] = useState<ChickenMixBatch[]>([
    { id: "cm_1", batchNumber: "BATCH-CM-20260626-01", supplier: "Global Poultry Farm", vehicle: "UP-16-T-3321", driver: "Sunil Dutt", quantity: 8.5, gypsumQuantity: 400, ammoniumSulphate: 150, rotavatorUsed: "John Deere 5050D Rotavator", mixingOperator: "Rajesh Kumar", mixStart: "08:30", mixEnd: "10:15", status: "Completed", createdAt: new Date(Date.now() - 4*60*60*1000).toISOString() }
  ]);

  const [paddyBatches, setPaddyBatches] = useState<PaddyReadyBatch[]>([
    { id: "pr_1", batchNumber: "BATCH-PR-20260626-01", ecMeterReading: 1.2, waterEcPassed: true, phReading: 7.0, phPassed: true, platformTransferDone: true, pileFormationDone: true, restTimerEnd: new Date(Date.now() + 18*60*60*1000).toISOString(), status: "Resting", createdAt: new Date(Date.now() - 6*60*60*1000).toISOString() }
  ]);

  const [finalBatches, setFinalBatches] = useState<FinalCompostBatch[]>([
    { id: "fc_1", batchNumber: "BATCH-FC-20260626-01", bagasseBatchId: "PH0A-2026-062601", chickenBatchId: "cm_1", paddyBatchId: "pr_1", loader: "CAT-924K Loader", operator: "Rajesh Kumar", mixStart: "13:30", mixEnd: "15:00", waterAdded: 1200, moistureReading: 73.5, status: "Completed", createdAt: new Date(Date.now() - 1*60*60*1000).toISOString() }
  ]);

  // MODULE 6: Chicken Manure Form States
  const [supplier, setSupplier] = useState("Global Poultry Farm");
  const [vehicle, setVehicle] = useState("UP-16-T-4552");
  const [driver, setDriver] = useState("Karan Singh");
  const [quantity, setQuantity] = useState<number>(6.5);
  const [gypsumQty, setGypsumQty] = useState<number>(300);
  const [asQty, setAsQty] = useState<number>(100);
  const [rotavator, setRotavator] = useState("John Deere 5050D Rotavator");
  const [chickenOperator, setChickenOperator] = useState(currentUser?.name || "Rajesh Kumar");
  const [mixStart, setMixStart] = useState("09:00");
  const [mixEnd, setMixEnd] = useState("11:30");

  // MODULE 7: Paddy Preparation States
  const [baleCutDone, setBaleCutDone] = useState(false);
  const [plasticRemoved, setPlasticRemoved] = useState(false);
  const [lagoonWashed, setLagoonWashed] = useState(false);
  const [waterEc, setWaterEc] = useState<number>(1.8); // initial ec
  const [paddyPh, setPaddyPh] = useState<number>(6.5); // initial pH
  const [ecTargetPassed, setEcTargetPassed] = useState(false);
  const [phTargetPassed, setPhPassed] = useState(false);
  const [phCorrection, setPhCorrection] = useState("");
  const [platformTransfer, setPlatformTransfer] = useState(false);
  const [pileFormation, setPileFormation] = useState(false);

  // MODULE 8: Final Mixing States
  const [selectedBagasse, setSelectedBagasse] = useState("PH0A-2026-062601");
  const [selectedChicken, setSelectedChicken] = useState("cm_1");
  const [selectedPaddy, setSelectedPaddy] = useState("pr_1");
  const [finalLoader, setFinalLoader] = useState("CAT-924K Loader");
  const [finalOperator, setFinalOperator] = useState(currentUser?.name || "Rajesh Kumar");
  const [finalStart, setFinalStart] = useState("14:00");
  const [finalEnd, setFinalEnd] = useState("16:30");
  const [finalWaterAdded, setFinalWaterAdded] = useState<number>(1000);
  const [moisturePercent, setMoisturePercent] = useState<number>(71.2); // initial moisture (deficient)
  const [moisturePassed, setMoisturePassed] = useState(false);

  const handleCreateChickenBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier || !vehicle || !driver || !quantity || !gypsumQty || !asQty) {
      alert("Please fill out all chemical and receipt parameters for Chicken Manure Processing.");
      return;
    }

    const newBatch: ChickenMixBatch = {
      id: "cm_" + Date.now(),
      batchNumber: `BATCH-CM-20260626-0${chickenBatches.length + 1}`,
      supplier,
      vehicle,
      driver,
      quantity,
      gypsumQuantity: gypsumQty,
      ammoniumSulphate: asQty,
      rotavatorUsed: rotavator,
      mixingOperator: chickenOperator,
      mixStart,
      mixEnd,
      status: "Completed",
      createdAt: new Date().toISOString()
    };

    setChickenBatches(prev => [newBatch, ...prev]);
    onAddLog(
      "CREATE_CHICKEN_BATCH",
      "Chicken Manure Process",
      `Generated Chicken Mix Batch ${newBatch.batchNumber} with ${quantity} Tons manure, ${gypsumQty}kg Gypsum, and ${asQty}kg Ammonium Sulphate.`
    );
    alert(`Success: Chicken Mix Batch ${newBatch.batchNumber} has been generated successfully!`);
    
    // reset form some values
    setVehicle("");
    setDriver("");
  };

  const handleRepeatWashing = () => {
    // Simulate washing reducing EC
    const nextEc = parseFloat((waterEc - 0.4).toFixed(2));
    setWaterEc(nextEc);
    if (nextEc < 1.5) {
      setEcTargetPassed(true);
      alert(`Washing Completed: EC is now ${nextEc} mS/cm, which is within the safe target < 1.5.`);
    } else {
      alert(`Washing continued. Current EC: ${nextEc} mS/cm. Please rinse again to bring EC below 1.5.`);
    }
  };

  const handleCorrectPh = () => {
    setPaddyPh(7.0);
    setPhPassed(true);
    alert("pH neutralized to target 7.0 using buffering agents.");
  };

  const handleCreatePaddyBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!baleCutDone || !plasticRemoved || !lagoonWashed) {
      alert("Ensure raw preprocessing steps (Bale cutting, Plastic removal, and Lagoon washing) are checked first.");
      return;
    }
    if (waterEc >= 1.5) {
      alert("Water Electrical Conductivity (EC) must be < 1.5. Run Lagoon washing loop again.");
      return;
    }
    if (paddyPh < 6.9 || paddyPh > 7.1) {
      alert("pH must be corrected to target 6.9 - 7.1 before generating the paddy ready batch.");
      return;
    }
    if (!platformTransfer || !pileFormation) {
      alert("Please confirm platform transfer and pile formation are complete.");
      return;
    }

    const restTime = new Date();
    restTime.setHours(restTime.getHours() + 2); // GAP 6: 2 hours rest timer

    const newBatch: PaddyReadyBatch = {
      id: "pr_" + Date.now(),
      batchNumber: `BATCH-PR-20260626-0${paddyBatches.length + 1}`,
      ecMeterReading: waterEc,
      waterEcPassed: true,
      phReading: paddyPh,
      phPassed: true,
      platformTransferDone: platformTransfer,
      pileFormationDone: pileFormation,
      restTimerEnd: restTime.toISOString(),
      status: "Resting",
      createdAt: new Date().toISOString()
    };

    setPaddyBatches(prev => [newBatch, ...prev]);
    onAddLog(
      "CREATE_PADDY_BATCH",
      "Paddy Preparation",
      `Prepared Paddy Ready Batch ${newBatch.batchNumber}. Rest countdown active (2h).`
    );
    alert(`Success: Paddy Ready Batch ${newBatch.batchNumber} created. It is now resting (2h) ✓.`);
  };

  const handleAddWaterFinalMixing = () => {
    setFinalWaterAdded(prev => prev + 250);
    const nextMoisture = parseFloat((moisturePercent + 1.2).toFixed(1));
    setMoisturePercent(nextMoisture);
    if (nextMoisture >= 73 && nextMoisture <= 74) {
      setMoisturePassed(true);
      alert(`Moisture optimal! Wetness is ${nextMoisture}%. Correcting actions passed.`);
    } else {
      alert(`Moisture level increased to ${nextMoisture}%. Optimal range is 73% - 74%. Continue adding water.`);
    }
  };

  const handleCreateFinalCompost = (e: React.FormEvent) => {
    e.preventDefault();
    if (moisturePercent < 73 || moisturePercent > 74) {
      alert("Cannot continue. Moisture must be in the range of 73-74% for proper microbial composting. Apply water additions.");
      return;
    }

    const newBatch: FinalCompostBatch = {
      id: "fc_" + Date.now(),
      batchNumber: `BATCH-FC-20260626-0${finalBatches.length + 1}`,
      bagasseBatchId: selectedBagasse,
      chickenBatchId: selectedChicken,
      paddyBatchId: selectedPaddy,
      loader: finalLoader,
      operator: finalOperator,
      mixStart: finalStart,
      mixEnd: finalEnd,
      waterAdded: finalWaterAdded,
      moistureReading: moisturePercent,
      status: "Completed",
      createdAt: new Date().toISOString()
    };

    setFinalBatches(prev => [newBatch, ...prev]);
    onAddLog(
      "CREATE_FINAL_COMPOST_BATCH",
      "Final Mixing",
      `Merged Bagasse ${selectedBagasse}, Chicken Mix ${selectedChicken}, and Paddy Mix ${selectedPaddy} into final batch ${newBatch.batchNumber}.`
    );
    alert(`Success: Enterprise Compost Batch ${newBatch.batchNumber} finalized and is ready for Phase 1 Tunnel Conditioning!`);
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Raw Materials &gt; Phase 0 Raw Processing</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Raw Substrate &amp; Pre-Treatment Hub</h1>
        <p className="text-xs text-slate-500 mt-0.5">Manage nitrogen conditioning of Chicken Manure (Module 6), Paddy bale desalinization &amp; EC washing (Module 7), and Phase 0 merging (Module 8).</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("chicken")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "chicken" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Chicken Manure Integration (M6)
        </button>
        <button
          onClick={() => setActiveTab("paddy")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "paddy" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Paddy Straw Desalinization (M7)
        </button>
        <button
          onClick={() => setActiveTab("final")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "final" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Final Merger &amp; Composting Mix (M8)
        </button>
      </div>

      {/* CHICKEN MANURE INTERACTIVE PANEL */}
      {activeTab === "chicken" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Receive & formulation Form */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-1">
              <Plus className="h-5 w-5 text-brand-600" />
              <h3 className="font-display font-black text-sm text-slate-900">Formulate Chicken Manure</h3>
            </div>

            <form onSubmit={handleCreateChickenBatch} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Supplier / Aviary</label>
                <input
                  type="text"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-800 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Dumper Vehicle</label>
                  <input
                    type="text"
                    placeholder="e.g. MH-12-PQ-8812"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Driver Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ram Singh"
                    value={driver}
                    onChange={(e) => setDriver(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Quantity (Tons)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg p-1.5 font-mono font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Gypsum (kg)</label>
                  <input
                    type="number"
                    value={gypsumQty}
                    onChange={(e) => setGypsumQty(parseInt(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg p-1.5 font-mono font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Ammon. Sulph (kg)</label>
                  <input
                    type="number"
                    value={asQty}
                    onChange={(e) => setAsQty(parseInt(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg p-1.5 font-mono font-bold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Active Rotavator Machine</label>
                <input
                  type="text"
                  value={rotavator}
                  onChange={(e) => setRotavator(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mix Start</label>
                  <input
                    type="time"
                    value={mixStart}
                    onChange={(e) => setMixStart(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mix End</label>
                  <input
                    type="time"
                    value={mixEnd}
                    onChange={(e) => setMixEnd(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mixing Operator</label>
                <input
                  type="text"
                  value={chickenOperator}
                  onChange={(e) => setChickenOperator(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 mt-3 shadow-xs cursor-pointer transition-colors"
              >
                <Zap className="h-4.5 w-4.5 text-brand-200" />
                <span>Generate Chicken Mix Batch</span>
              </button>
            </form>
          </div>

          {/* Batches Table Display */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-black text-sm text-slate-900">Conditioned Chicken Manure Batches</h3>
              <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">READY TO MIX</span>
            </div>

            <div className="space-y-4">
              {chickenBatches.map(b => (
                <div key={b.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/40">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-brand-600" />
                      <span className="font-black text-xs text-slate-800">{b.batchNumber}</span>
                    </div>
                    <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Fully Conditioned
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Manure Quantity</span>
                      <span className="font-bold text-slate-800">{b.quantity} Tons</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Gypsum Addition</span>
                      <span className="font-bold text-slate-800">{b.gypsumQuantity} kg</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Ammonium Sulph.</span>
                      <span className="font-bold text-slate-800">{b.ammoniumSulphate} kg</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Rotavator Machine</span>
                      <span className="font-semibold text-slate-700 truncate block">{b.rotavatorUsed}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <div><b>Operator:</b> {b.mixingOperator}</div>
                    <div><b>Mix Time:</b> {b.mixStart} - {b.mixEnd}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PADDY STRAW PREPARATION PANEL */}
      {activeTab === "paddy" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Preprocessing Step form */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              <h3 className="font-display font-black text-sm text-slate-900">Checklist &amp; Desalinization</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-2 border-b border-slate-100 pb-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={baleCutDone}
                    onChange={(e) => setBaleCutDone(e.target.checked)}
                    className="h-4 w-4 rounded text-brand-600 border-slate-300 mt-0.5"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">Paddy Bale Cutting Done</span>
                    <span className="text-[10px] text-slate-500">Confirm wire binders and ties are split.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={plasticRemoved}
                    onChange={(e) => setPlasticRemoved(e.target.checked)}
                    className="h-4 w-4 rounded text-brand-600 border-slate-300 mt-0.5"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">Plastic Coverings Removed</span>
                    <span className="text-[10px] text-slate-500">Validate no plastic shreds remain on composting floor.</span>
                  </div>
                </label>
              </div>

              {/* Lagoon Washing Interactive EC Controller */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Lagoon Washing &amp; EC check</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    waterEc < 1.5 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                  }`}>
                    EC: {waterEc} mS/cm
                  </span>
                </div>
                
                <div className="text-[11px] text-slate-500 leading-normal">
                  Electrical Conductivity (EC) target must be <b>&lt; 1.5 mS/cm</b> to prevent salinity stunt. If higher, you must repeat lagoon washing.
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleRepeatWashing}
                    className="flex-1 py-1.5 px-2 bg-brand-600 text-white rounded font-bold text-[10px] hover:bg-brand-700 flex items-center justify-center gap-1 transition-colors"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Repeat Washing Cycle</span>
                  </button>
                  <label className="flex items-center gap-1.5 font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={lagoonWashed}
                      onChange={(e) => setLagoonWashed(e.target.checked)}
                      className="h-3.5 w-3.5"
                    />
                    <span>Washed</span>
                  </label>
                </div>
              </div>

              {/* pH Reading Control */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Straw pH Level</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    paddyPh === 7.0 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    pH: {paddyPh}
                  </span>
                </div>
                
                {paddyPh !== 7.0 && (
                  <div className="space-y-2">
                    <div className="text-[10px] text-amber-800 font-bold bg-amber-50 p-2 border border-amber-100 rounded-lg flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                      <span>Correction Required: Target is neutral (7.0)</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCorrectPh}
                      className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[10px] transition-colors"
                    >
                      Apply Lime / Buffer Adjuster (Set to 7.0)
                    </button>
                  </div>
                )}
              </div>

              {/* GAP 6 Tilting & Washing Details */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <span className="font-bold text-slate-800">Tilting & Flipping Cycles</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase">Tilt 1 (2-3 hrs)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="2.0"
                      max="3.0"
                      value={ecTargetPassed ? 2.5 : 0}
                      disabled
                      className="w-full border border-slate-250 rounded p-1.5 font-mono text-center bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase">Tilt 2 (1 hr)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      value={ecTargetPassed ? 1.0 : 0}
                      disabled
                      className="w-full border border-slate-250 rounded p-1.5 font-mono text-center bg-slate-100"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={platformTransfer}
                    onChange={(e) => setPlatformTransfer(e.target.checked)}
                    className="h-3.5 w-3.5 text-brand-600 rounded"
                  />
                  <span>Platform Transfer Done</span>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase">Platform Flips (Min 2)</label>
                    <input
                      type="number"
                      defaultValue={2}
                      disabled
                      className="w-full border border-slate-250 rounded p-1.5 font-mono text-center bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase">Pile Height (Max 1.5m)</label>
                    <input
                      type="number"
                      step="0.1"
                      defaultValue={1.4}
                      disabled
                      className="w-full border border-slate-250 rounded p-1.5 font-mono text-center bg-slate-100"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={pileFormation}
                    onChange={(e) => setPileFormation(e.target.checked)}
                    className="h-3.5 w-3.5 text-brand-600 rounded"
                  />
                  <span>Pile Formation Complete</span>
                </label>
              </div>

              {/* pH Range Gate 6.9 - 7.1 */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">pH Verification Gate</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                    paddyPh >= 6.9 && paddyPh <= 7.1 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                  }`}>
                    {paddyPh} pH
                  </span>
                </div>
                <div className="text-[10px] text-slate-500">Must be strictly between 6.9 and 7.1.</div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={paddyPh}
                    onChange={(e) => setPaddyPh(parseFloat(e.target.value))}
                    className="w-20 border border-slate-250 rounded p-1 font-mono text-center"
                  />
                  <button
                    type="button"
                    onClick={() => { setPaddyPh(7.0); setPhPassed(true); }}
                    className="flex-1 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold"
                  >
                    Set to Neutral (7.0)
                  </button>
                </div>
              </div>

              <button
                onClick={handleCreatePaddyBatch}
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold text-xs shadow-xs"
              >
                Create Paddy Ready Batch (2hr Rest Timer)
              </button>
            </div>
          </div>

          {/* Batches Table Display */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-black text-sm text-slate-900">Straw Desalinization &amp; Rest Timers</h3>
              <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">2H REST PERIOD</span>
            </div>

            <div className="space-y-4">
              {paddyBatches.map(b => (
                <div key={b.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/40 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <Sprout className="h-4 w-4 text-emerald-600" />
                      <span className="font-black text-xs text-slate-800">{b.batchNumber}</span>
                    </div>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                      <Clock className="h-3.5 w-3.5" /> Resting (Water Absorption)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Lagoon EC</span>
                      <span className="font-bold text-slate-800">{b.ecMeterReading} mS/cm</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">pH Reading</span>
                      <span className="font-bold text-slate-800">{b.phReading} (Neutral)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Rest Countdown</span>
                      <span className="font-bold text-brand-700 font-mono">18 hrs left</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Washing Cert</span>
                      <span className="font-semibold text-emerald-700 flex items-center gap-0.5">
                        <ShieldCheck className="h-3.5 w-3.5" /> PASSED
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FINAL MIX MERGER PANEL */}
      {activeTab === "final" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Receive & formulation Form */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-1">
              <Plus className="h-5 w-5 text-brand-600" />
              <h3 className="font-display font-black text-sm text-slate-900">Merge Final Substrate</h3>
            </div>

            <form onSubmit={handleCreateFinalCompost} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Bagasse Heap (0A/0B)</label>
                <select
                  value={selectedBagasse}
                  onChange={(e) => setSelectedBagasse(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-800 font-bold"
                >
                  <option value="PH0A-2026-062601">PH0A-2026-062601 - Bunker B1 Completed</option>
                  <option value="PH0A-2026-062602">PH0A-2026-062602 - Bunker B3 Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Chicken Manure Mix (M6)</label>
                <select
                  value={selectedChicken}
                  onChange={(e) => setSelectedChicken(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-800 font-bold"
                >
                  {chickenBatches.map(b => (
                    <option key={b.id} value={b.id}>{b.batchNumber} ({b.quantity} Tons)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Paddy Straw Batch (M7)</label>
                <select
                  value={selectedPaddy}
                  onChange={(e) => setSelectedPaddy(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-800 font-bold"
                >
                  {paddyBatches.map(b => (
                    <option key={b.id} value={b.id}>{b.batchNumber} (EC: {b.ecMeterReading})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Loader Machine</label>
                  <input
                    type="text"
                    value={finalLoader}
                    onChange={(e) => setFinalLoader(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mix Operator</label>
                  <input
                    type="text"
                    value={finalOperator}
                    onChange={(e) => setFinalOperator(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mix Start</label>
                  <input
                    type="time"
                    value={finalStart}
                    onChange={(e) => setFinalStart(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mix End</label>
                  <input
                    type="time"
                    value={finalEnd}
                    onChange={(e) => setFinalEnd(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                  />
                </div>
              </div>

              {/* Moisture Addition Iterative Checker */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Moisture Verification</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] ${
                    moisturePercent >= 73 && moisturePercent <= 74 
                      ? "bg-emerald-100 text-emerald-800" 
                      : "bg-red-100 text-red-800"
                  }`}>
                    {moisturePercent}% (Target: 73-74%)
                  </span>
                </div>

                <div className="text-[10px] leading-normal text-slate-500">
                  Composting requires strict target moisture. Current is <b>{moisturePercent}%</b>. Apply water additions until optimal.
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddWaterFinalMixing}
                    className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[10px] flex items-center justify-center gap-1"
                  >
                    <Droplets className="h-3.5 w-3.5" />
                    <span>Apply Water Addition</span>
                  </button>
                  <span className="font-mono font-bold text-slate-600 text-[10px]">{finalWaterAdded} L added</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg text-xs"
              >
                Execute Final Merger &amp; Formulation
              </button>
            </form>
          </div>

          {/* Batches Table Display */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-black text-sm text-slate-900">Final Compost Batches (Ready for Phase 1 Tunnel)</h3>
              <span className="text-xs font-mono bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded font-bold">STAGES 0E</span>
            </div>

            <div className="space-y-4">
              {finalBatches.map(b => (
                <div key={b.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/40 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Layers className="h-4.5 w-4.5 text-emerald-600" />
                      <span className="font-black text-xs text-slate-800">{b.batchNumber}</span>
                    </div>
                    <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Formulation Validated
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Bagasse Source</span>
                      <span className="font-bold text-slate-800 font-mono">{b.bagasseBatchId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Chicken Mix ID</span>
                      <span className="font-bold text-slate-800 font-mono">{b.chickenBatchId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Paddy Straw ID</span>
                      <span className="font-bold text-slate-800 font-mono">{b.paddyBatchId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Moisture Cert</span>
                      <span className="font-black text-emerald-700">{b.moistureReading}% (Passed)</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <div><b>Operator:</b> {b.operator} | <b>Loader:</b> {b.loader}</div>
                    <div><b>Water Added:</b> {b.waterAdded} L</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
