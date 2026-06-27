import React, { useState } from "react";
import { Warehouse, Plus, RefreshCw, Droplet, Layers, Beaker, Check, Trash2, ArrowRight } from "lucide-react";
import { InventoryStatus, User } from "../types";

interface InventoryProps {
  inventory: InventoryStatus;
  currentUser: User | null;
  onUpdateInventory: (data: Partial<InventoryStatus>) => void;
}

export default function Inventory({ inventory, currentUser, onUpdateInventory }: InventoryProps) {
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<"lime" | "water" | "pile" | "gypsum" | "as" | "paddy">("lime");
  const [adjustQty, setAdjustQty] = useState(100);
  const [pileName, setPileName] = useState("OB-BATCH-2026-19");
  const [pileLocation, setPileLocation] = useState("North Deck G2");
  const [pileQty, setPileQty] = useState(50);
  const [pilepH, setPilepH] = useState(6.0);

  // GAP 18: Local states for extended inventory items (initialized with defaults or loaded from server)
  const [gypsumQty, setGypsumQty] = useState(1200);
  const [asQty, setAsQty] = useState(800);
  const [paddyQty, setPaddyQty] = useState(45.0);

  const handleAdjustLime = () => {
    if (selectedItem === "lime") {
      const current = inventory.limeStorage.qty;
      onUpdateInventory({
        limeStorage: { qty: current + Number(adjustQty), unit: "kg" }
      });
    } else if (selectedItem === "gypsum") {
      setGypsumQty(prev => prev + Number(adjustQty));
    } else if (selectedItem === "as") {
      setAsQty(prev => prev + Number(adjustQty));
    } else if (selectedItem === "paddy") {
      setPaddyQty(prev => prev + Number(adjustQty));
    } else if (selectedItem === "water") {
      onUpdateInventory({
        waterSourceStatus: `Operational - Flow rate ${adjustQty}L/min`
      });
    } else if (selectedItem === "pile") {
      const newPile = {
        id: "OB" + (inventory.oldBagasse.length + 1),
        name: pileName,
        location: pileLocation,
        qty: Number(pileQty),
        unit: "Tons",
        pH: Number(pilepH)
      };
      onUpdateInventory({
        oldBagasse: [...inventory.oldBagasse, newPile]
      });
    }
    setShowAdjustModal(false);
  };

  const handleDeletePile = (id: string) => {
    const updated = inventory.oldBagasse.filter(p => p.id !== id);
    onUpdateInventory({
      oldBagasse: updated
    });
  };

  return (
    <div className="space-y-6" id="inventory-module">
      {/* Title block */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
            <Warehouse className="h-6 w-6 text-brand-600" />
            Raw Feedstocks & Consumables Inventory
          </h1>
          <p className="text-xs text-slate-500">
            Real-time visual monitoring of high-pH lime bags, incoming raw bagasse bins, and sprinkler network water flow diagnostics.
          </p>
        </div>
        
        <button
          onClick={() => {
            setSelectedItem("lime");
            setShowAdjustModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 shadow-xs self-start md:self-auto"
        >
          <Plus className="h-4 w-4" /> Log Inventory Intake
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Old Bagasse Stockpiles */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="h-5 w-5 text-indigo-500" />
                Raw Bagasse Stockpiles (Old Bagasse)
              </h2>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono font-bold">
                Total Piles: {inventory.oldBagasse.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inventory.oldBagasse.map((p) => (
                <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-indigo-300 transition-colors">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-mono text-sm font-bold text-slate-900">{p.name}</h3>
                        <p className="text-[11px] text-slate-400">Bay/Area: {p.location}</p>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 font-mono">
                        {p.pH} pH
                      </span>
                    </div>

                    <div className="flex justify-between items-end pt-2 border-t border-slate-200/50 text-xs">
                      <div>
                        <span className="text-slate-400">Available Stock:</span>
                        <p className="text-base font-bold text-slate-800 font-display mt-0.5">{p.qty} {p.unit}</p>
                      </div>
                      {currentUser?.role === "Admin" && (
                        <button
                          onClick={() => handleDeletePile(p.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Consumables & Systems */}
        <div className="space-y-6">
          {/* Lime Storage */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Beaker className="h-5 w-5 text-amber-500" />
              Hydrated Lime Storage
            </h2>
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current Buffer Stock</p>
              <p className="text-4xl font-extrabold text-amber-800 font-display my-1">{inventory.limeStorage.qty} <span className="text-sm text-amber-600 font-semibold">{inventory.limeStorage.unit}</span></p>
              <p className="text-xs text-slate-500">Essential for bagasse pile pH balance & titration formula.</p>
            </div>
          </div>

          {/* GAP 18: Gypsum, AS, Paddy Straw */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Warehouse className="h-5 w-5 text-emerald-600" />
              SOP Raw Materials & Consumables
            </h2>
            
            {/* Gypsum */}
            <div className={`p-4 rounded-xl border ${gypsumQty < 500 ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-250"}`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-700">Gypsum (QC Gate additive)</span>
                {gypsumQty < 500 && <span className="text-[8px] bg-red-650 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">Low Stock</span>}
              </div>
              <p className="text-2xl font-black text-slate-900 font-display mt-1">{gypsumQty} <span className="text-xs font-bold text-slate-500">kg</span></p>
              <p className="text-[9px] text-slate-400 mt-1">Reorder level: 500 kg · Used in raw pre-treatment & mixing</p>
            </div>

            {/* Ammonium Sulphate (AS) */}
            <div className={`p-4 rounded-xl border ${asQty < 300 ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-250"}`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-700">Ammonium Sulphate (AS)</span>
                {asQty < 300 && <span className="text-[8px] bg-red-650 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">Low Stock</span>}
              </div>
              <p className="text-2xl font-black text-slate-900 font-display mt-1">{asQty} <span className="text-xs font-bold text-slate-500">kg</span></p>
              <p className="text-[9px] text-slate-400 mt-1">Reorder level: 300 kg · Provides composting nitrogen feed</p>
            </div>

            {/* Paddy Straw */}
            <div className={`p-4 rounded-xl border ${paddyQty < 10.0 ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-250"}`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-700">Paddy Straw</span>
                {paddyQty < 10.0 && <span className="text-[8px] bg-red-650 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">Low Stock</span>}
              </div>
              <p className="text-2xl font-black text-slate-900 font-display mt-1">{paddyQty} <span className="text-xs font-bold text-slate-500">Tons</span></p>
              <p className="text-[9px] text-slate-400 mt-1">Reorder level: 10.0 Tons · Key ingredient for composting piles</p>
            </div>
          </div>

          {/* Water Network */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Droplet className="h-5 w-5 text-blue-500" />
              Sprinkler Water Network
            </h2>
            <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 text-center">
              <div className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
              <span className="text-xs font-semibold text-slate-600">Sprinkler Pump Grid Status</span>
              <p className="text-sm font-bold text-blue-900 mt-2 font-mono">{inventory.waterSourceStatus}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ADJUSTMENT DIALOG MODAL (COMPLY WITH FRAMEWORK DIALOG RESTRICTIONS) */}
      {showAdjustModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden shadow-lg animate-in fade-in zoom-in duration-150">
            <div className="bg-slate-900 text-white p-5">
              <h3 className="text-base font-display font-bold">Log Inventory Ingestion Record</h3>
              <p className="text-xs text-slate-400 mt-1">Digitize feedstock adjustments and inbound material logs.</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Inventory Feedstock Category</label>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] sm:text-xs">
                  <button
                    onClick={() => setSelectedItem("lime")}
                    className={`p-2 border rounded-lg font-semibold ${selectedItem === "lime" ? "bg-brand-50 border-brand-500 text-brand-700 font-black" : "bg-white border-slate-200"}`}
                  >
                    Lime
                  </button>
                  <button
                    onClick={() => setSelectedItem("gypsum")}
                    className={`p-2 border rounded-lg font-semibold ${selectedItem === "gypsum" ? "bg-brand-50 border-brand-500 text-brand-700 font-black" : "bg-white border-slate-200"}`}
                  >
                    Gypsum
                  </button>
                  <button
                    onClick={() => setSelectedItem("as")}
                    className={`p-2 border rounded-lg font-semibold ${selectedItem === "as" ? "bg-brand-50 border-brand-500 text-brand-700 font-black" : "bg-white border-slate-200"}`}
                  >
                    AS (N)
                  </button>
                  <button
                    onClick={() => setSelectedItem("paddy")}
                    className={`p-2 border rounded-lg font-semibold ${selectedItem === "paddy" ? "bg-brand-50 border-brand-500 text-brand-700 font-black" : "bg-white border-slate-200"}`}
                  >
                    Paddy Straw
                  </button>
                  <button
                    onClick={() => setSelectedItem("water")}
                    className={`p-2 border rounded-lg font-semibold ${selectedItem === "water" ? "bg-brand-50 border-brand-500 text-brand-700 font-black" : "bg-white border-slate-200"}`}
                  >
                    Water Flow
                  </button>
                  <button
                    onClick={() => setSelectedItem("pile")}
                    className={`p-2 border rounded-lg font-semibold ${selectedItem === "pile" ? "bg-brand-50 border-brand-500 text-brand-700 font-black" : "bg-white border-slate-200"}`}
                  >
                    Bagasse Pile
                  </button>
                </div>
              </div>

              {selectedItem === "lime" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Inbound Quantity Intake (kg)</label>
                  <input
                    type="number"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                  />
                </div>
              )}

              {selectedItem === "gypsum" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Gypsum Intake (kg)</label>
                  <input
                    type="number"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                  />
                </div>
              )}

              {selectedItem === "as" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Ammonium Sulphate Intake (kg)</label>
                  <input
                    type="number"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                  />
                </div>
              )}

              {selectedItem === "paddy" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Paddy Straw Intake (Tons)</label>
                  <input
                    type="number"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                  />
                </div>
              )}

              {selectedItem === "water" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Verified Network Flow Rate (L/min)</label>
                  <input
                    type="number"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                  />
                </div>
              )}

              {selectedItem === "pile" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700">Pile ID Name</label>
                      <input
                        type="text"
                        value={pileName}
                        onChange={(e) => setPileName(e.target.value)}
                        className="w-full text-xs border border-slate-200 rounded p-2 font-mono uppercase"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700">Storage Location</label>
                      <input
                        type="text"
                        value={pileLocation}
                        onChange={(e) => setPileLocation(e.target.value)}
                        className="w-full text-xs border border-slate-200 rounded p-2"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700">Net Quantity (Tons)</label>
                      <input
                        type="number"
                        value={pileQty}
                        onChange={(e) => setPileQty(Number(e.target.value))}
                        className="w-full text-xs border border-slate-200 rounded p-2 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700">Pile pH Rating</label>
                      <input
                        type="number"
                        step="0.1"
                        value={pilepH}
                        onChange={(e) => setPilepH(Number(e.target.value))}
                        className="w-full text-xs border border-slate-200 rounded p-2 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-end gap-2.5">
              <button
                onClick={() => setShowAdjustModal(false)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAdjustLime}
                className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700"
              >
                Ingest Material
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
