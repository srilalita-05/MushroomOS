import React from "react";
import { 
  TrendingUp, Award, Clock, Droplets, Truck, Layers, 
  Database, ShieldAlert, CheckCircle, RefreshCw, BarChart2 
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell 
} from "recharts";

export default function OwnerDashboard() {
  // Mock executive KPIs
  const kpis = [
    { title: "Overall Equipment Effectiveness (OEE)", value: "88.4%", change: "+2.1% this week", icon: Award, color: "text-emerald-600 bg-emerald-50" },
    { title: "Average Cycle Duration", value: "324 Hrs", change: "-12 Hrs (Optimal)", icon: Clock, color: "text-brand-600 bg-brand-50" },
    { title: "Material Utilization Rate", value: "96.5%", change: "+0.4% vs last batch", icon: Droplets, color: "text-blue-600 bg-blue-50" },
    { title: "Substrate Yield Ratio", value: "1:2.45", change: "Exceeds standard 1:2.2", icon: TrendingUp, color: "text-amber-600 bg-amber-50" }
  ];

  // Material consumption data
  const materialData = [
    { name: "Bagasse", consumed: 124.5, target: 130 },
    { name: "Chicken Manure", consumed: 48.2, target: 50 },
    { name: "Gypsum", consumed: 14.8, target: 15 },
    { name: "Ammon. Sulph.", consumed: 6.2, target: 6 }
  ];

  const COLORS = ["#0284c7", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Executive suite &gt; KPI Command Board</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Owner &amp; Executive Command Board</h1>
        <p className="text-xs text-slate-500 mt-0.5">High-level enterprise overview of yield parameters, Overall Equipment Effectiveness (OEE), material consumption (Module 19), and cycle time statistics.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block leading-tight">{kpi.title}</span>
                <span className="text-xl font-black text-slate-900 block font-display">{kpi.value}</span>
                <span className="text-[10px] font-bold text-slate-500 block">{kpi.change}</span>
              </div>

              <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Material Consumption Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-4 flex justify-between items-center">
            <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-1.5">
              <BarChart2 className="h-4.5 w-4.5 text-brand-600" />
              <span>Material Consumption vs Target (Tons / Batch)</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Current Run BATCH-FC-01</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={materialData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="consumed" fill="#3b82f6" name="Consumed Qty" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="#e2e8f0" name="Target Budget" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Facility Occupancy */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3">
            Active Composting Refineries
          </h3>

          <div className="space-y-3.5 text-xs">
            {[
              { label: "Primary Bunkers (Phase 0B)", count: "2 / 3 Bays Occupied", pct: 66, color: "bg-brand-600" },
              { label: "Secondary Bunkers (Phase 0D)", count: "1 / 3 Bays Occupied", pct: 33, color: "bg-blue-600" },
              { label: "Pasteurization Tunnels (Phase 2)", count: "2 / 3 Tunnels Active", pct: 66, color: "bg-emerald-600" },
              { label: "Logistics Fleet", count: "2 / 3 Trucks In-Transit", pct: 66, color: "bg-amber-600" }
            ].map((fac, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>{fac.label}</span>
                  <span className="font-mono text-slate-500">{fac.count}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${fac.color}`} style={{ width: `${fac.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
