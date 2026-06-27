import React, { useState } from "react";
import { FileText, Search, Download, Table, ShieldAlert, FileSpreadsheet, Eye, ChevronRight, Filter } from "lucide-react";
import { Vehicle, MaterialReceipt, Phase0ABatch, AuditLog } from "../types";

interface ReportsProps {
  vehicles: Vehicle[];
  receipts: MaterialReceipt[];
  batches: Phase0ABatch[];
  logs: AuditLog[];
}

export default function Reports({ vehicles, receipts, batches, logs }: ReportsProps) {
  const [activeTab, setActiveTab] = useState<"receipts" | "batches" | "vehicles" | "audit">("receipts");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");

  // Search filter helper
  const filterData = (data: any[]) => {
    return data.filter(item => {
      const stringified = JSON.stringify(item).toLowerCase();
      const matchesSearch = stringified.includes(searchQuery.toLowerCase());
      
      if (filterStatus === "ALL") return matchesSearch;
      if (item.status) {
        return matchesSearch && item.status.toUpperCase() === filterStatus.toUpperCase();
      }
      return matchesSearch;
    });
  };

  // CSV Simulation Export Helper
  const downloadCSV = (tabType: string, data: any[]) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map(row => 
      Object.values(row).map(val => 
        typeof val === 'object' ? `"${JSON.stringify(val).replace(/"/g, '""')}"` : `"${val}"`
      ).join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `mushroomos_traceability_${tabType}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" id="reports-module">
      {/* Title banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-6 w-6 text-brand-600" />
            Batch Traceability & Security Audit Portal
          </h1>
          <p className="text-xs text-slate-500">
            Real-time querying of chemical titrations, weight bills, mandatory camera logs, and facility operational logs.
          </p>
        </div>

        <button
          onClick={() => {
            if (activeTab === "receipts") downloadCSV("material_receipts", receipts);
            else if (activeTab === "batches") downloadCSV("phase0a_batches", batches);
            else if (activeTab === "vehicles") downloadCSV("vehicle_manifests", vehicles);
            else if (activeTab === "audit") downloadCSV("security_audit_logs", logs);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-950 text-white rounded-lg text-xs font-semibold shadow-xs"
        >
          <FileSpreadsheet className="h-4 w-4" /> Export CSV Sheet
        </button>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 text-xs font-semibold overflow-x-auto whitespace-nowrap">
        {[
          { key: "receipts", label: "Material Receipts Logs" },
          { key: "batches", label: "Phase 0A Batches Trace" },
          { key: "vehicles", label: "Yard Vehicle Manifest" },
          { key: "audit", label: "Security Audit Trail Logs" }
        ].map(t => (
          <button
            key={t.key}
            onClick={() => {
              setActiveTab(t.key as any);
              setFilterStatus("ALL");
            }}
            className={`px-4 py-3 border-b-2 font-display transition-colors ${
              activeTab === t.key
                ? "border-brand-600 text-brand-700 font-extrabold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Query Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search logs by ID, vehicle number, operator, supplier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm border border-slate-200 rounded-lg pl-9 pr-4 py-2"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 font-semibold text-slate-600 bg-white"
          >
            <option value="ALL">Show All Statuses</option>
            {activeTab === "receipts" && (
              <>
                <option value="Available for Phase 0A">Available for Phase 0A</option>
                <option value="Partially Consumed">Partially Consumed</option>
                <option value="Fully Consumed">Fully Consumed</option>
              </>
            )}
            {activeTab === "batches" && (
              <>
                <option value="Draft">Draft</option>
                <option value="Mixing & Wetting">Mixing & Wetting</option>
                <option value="Heap Formation">Heap Formation</option>
                <option value="Completed">Completed</option>
              </>
            )}
            {activeTab === "vehicles" && (
              <>
                <option value="Entered">Entered</option>
                <option value="Unloading">Unloading</option>
                <option value="Weighed">Weighed</option>
                <option value="Departed">Departed</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* DATA TABLES (SAP FIORI STYLE) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        {activeTab === "receipts" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-4">Receipt ID</th>
                  <th className="p-4">Date / Time</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4">Vehicle No</th>
                  <th className="p-4 text-right">Net Quantity</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filterData(receipts).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">No matching material receipts found.</td>
                  </tr>
                ) : (
                  filterData(receipts).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-brand-700">{r.receiptId}</td>
                      <td className="p-4 text-slate-500">{r.date} {r.time}</td>
                      <td className="p-4 text-slate-800 font-semibold">{r.supplierName}</td>
                      <td className="p-4 font-mono">{r.vehicleNumber}</td>
                      <td className="p-4 text-right font-mono font-bold text-slate-900">{r.quantityReceived} {r.unit}</td>
                      <td className="p-4 font-mono text-slate-500">{r.storageLocation}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === "Available for Phase 0A" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                          r.status === "Partially Consumed" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                          "bg-slate-100 text-slate-500"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "batches" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-4">Batch Number</th>
                  <th className="p-4">Creation Date</th>
                  <th className="p-4">Operator</th>
                  <th className="p-4 text-right">Old Bagasse</th>
                  <th className="p-4 text-right">New Bagasse</th>
                  <th className="p-4 text-right">Lime (kg)</th>
                  <th className="p-4 text-right">Moisture</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filterData(batches).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">No matching Phase 0A batches found.</td>
                  </tr>
                ) : (
                  filterData(batches).map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-900">{b.batchNumber}</td>
                      <td className="p-4 text-slate-500">{new Date(b.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-slate-800 font-semibold">{b.operatorName}</td>
                      <td className="p-4 text-right font-mono">{b.oldBagasseQuantityUsed || 0} T</td>
                      <td className="p-4 text-right font-mono">{b.newBagasseQuantityUsed || 0} T</td>
                      <td className="p-4 text-right font-mono">{b.actualLimeAdded || 0} kg</td>
                      <td className="p-4 text-right font-mono font-bold text-brand-700">{b.moistureReading || "N/A"}%</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === "Completed" ? "bg-emerald-100 text-emerald-800" :
                          b.status === "Heap Formation" ? "bg-cyan-100 text-cyan-800" :
                          b.status === "Mixing & Wetting" ? "bg-blue-100 text-blue-800" :
                          "bg-amber-100 text-amber-800"
                        }`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "vehicles" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-4">Vehicle Plate No</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Driver Name</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4">Arrival Date / Time</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filterData(vehicles).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">No matching vehicles found.</td>
                  </tr>
                ) : (
                  filterData(vehicles).map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-900">{v.vehicleNumber}</td>
                      <td className="p-4 text-slate-500">{v.vehicleType}</td>
                      <td className="p-4 text-slate-800 font-semibold">{v.driverName}</td>
                      <td className="p-4 text-slate-500">{v.supplierName}</td>
                      <td className="p-4 font-mono text-slate-500">{v.arrivalDate} {v.arrivalTime}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === "Departed" ? "bg-slate-100 text-slate-500" : "bg-amber-100 text-amber-800"
                        }`}>
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "audit" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-4">Timestamp (UTC)</th>
                  <th className="p-4">Username</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Compliance Event Type</th>
                  <th className="p-4">Module</th>
                  <th className="p-4">Traceability Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {filterData(logs).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">No security audit records match your query.</td>
                  </tr>
                ) : (
                  filterData(logs).map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 text-slate-400">{l.timestamp.replace("T", " ").substring(0, 19)}</td>
                      <td className="p-4 font-bold text-slate-800">{l.username}</td>
                      <td className="p-4 text-slate-500">{l.role}</td>
                      <td className="p-4 text-indigo-700 font-bold">{l.action}</td>
                      <td className="p-4 text-slate-500">{l.module}</td>
                      <td className="p-4 text-slate-700 leading-normal">{l.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
