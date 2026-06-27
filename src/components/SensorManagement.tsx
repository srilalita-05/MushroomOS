import React, { useState, useEffect } from "react";
import { 
  Activity, Thermometer, Droplets, RefreshCw, AlertTriangle, 
  CheckCircle, Plus, Trash2, Sliders, ShieldAlert, Cpu
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from "recharts";

interface SensorNode {
  id: string;
  name: string;
  location: string;
  sensorType: "Temperature" | "Moisture" | "pH" | "EC" | "Tunnel Probe";
  currentValue: number;
  unit: string;
  status: "Online" | "Offline" | "Requires Calibration";
  lastCalibrationDate: string;
  offset: number;
}

export default function SensorManagement({ onAddLog }: { onAddLog: (action: string, module: string, details: string) => void }) {
  const [sensors, setSensors] = useState<SensorNode[]>([
    { id: "S-101", name: "Pile A Temperature Array", location: "Hangar Bin A3", sensorType: "Temperature", currentValue: 68.4, unit: "°C", status: "Online", lastCalibrationDate: "2026-06-01", offset: 0.1 },
    { id: "S-102", name: "Bunker B1 Wetness Sensor", location: "Bunker B1 (Primary)", sensorType: "Moisture", currentValue: 73.2, unit: "%", status: "Online", lastCalibrationDate: "2026-06-15", offset: -0.5 },
    { id: "S-103", name: "Straw Wash EC Meter", location: "Lagoon desalinization", sensorType: "EC", currentValue: 1.25, unit: "mS/cm", status: "Online", lastCalibrationDate: "2026-05-20", offset: 0.0 },
    { id: "S-104", name: "Compost pH Probe", location: "Merger Yard 2", sensorType: "pH", currentValue: 7.02, unit: "pH", status: "Requires Calibration", lastCalibrationDate: "2026-04-10", offset: 0.3 },
    { id: "S-105", name: "Tunnel 1 High-Temp Core Probe", location: "Tunnel Alpha Core", sensorType: "Tunnel Probe", currentValue: 59.8, unit: "°C", status: "Online", lastCalibrationDate: "2026-06-25", offset: 0.0 },
    { id: "S-106", name: "Yard 4 Backup Moisture Gauge", location: "South Yard pile 5", sensorType: "Moisture", currentValue: 0.0, unit: "%", status: "Offline", lastCalibrationDate: "2026-03-01", offset: 1.2 }
  ]);

  // Calibration Form State
  const [calibratingId, setCalibratingId] = useState<string | null>(null);
  const [calibrationOffset, setCalibrationOffset] = useState<number>(0);

  // Recharts interactive mock history data
  const [historyData, setHistoryData] = useState([
    { time: "08:00", temp: 58.2, moisture: 72.1 },
    { time: "09:00", temp: 59.5, moisture: 72.5 },
    { time: "10:00", temp: 60.1, moisture: 72.8 },
    { time: "11:00", temp: 61.4, moisture: 73.1 },
    { time: "12:00", temp: 61.0, moisture: 73.2 },
    { time: "13:00", temp: 60.8, moisture: 73.5 },
    { time: "14:00", temp: 59.8, moisture: 73.2 }
  ]);

  // Periodic simulated values change
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => prev.map(s => {
        if (s.status === "Offline") return s;
        let variation = (Math.random() - 0.5) * 0.4;
        let value = parseFloat((s.currentValue + variation).toFixed(2));
        if (s.sensorType === "pH") value = Math.max(0, Math.min(14, value));
        return {
          ...s,
          currentValue: value
        };
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleCalibrate = (id: string) => {
    const s = sensors.find(x => x.id === id);
    if (s) {
      setCalibratingId(id);
      setCalibrationOffset(s.offset);
    }
  };

  const saveCalibration = () => {
    if (!calibratingId) return;

    setSensors(prev => prev.map(s => {
      if (s.id === calibratingId) {
        return {
          ...s,
          offset: calibrationOffset,
          status: "Online" as const,
          lastCalibrationDate: new Date().toISOString().substring(0, 10)
        };
      }
      return s;
    }));

    onAddLog(
      "SENSOR_CALIBRATION",
      "Sensor Management",
      `Calibrated sensor node ${calibratingId} with offset ${calibrationOffset}.`
    );

    setCalibratingId(null);
    alert(`Success: Sensor node calibrated. Calibration cert stored.`);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">IoT &gt; Sensor telemetry</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Industrial Sensor Telemetry</h1>
        <p className="text-xs text-slate-500 mt-0.5">Realtime monitoring of environmental probes, sensor calibration matrices (Module 16), and instant alerts for offline sensor units.</p>
      </div>

      {/* Primary Analytics Graph Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Telemetry Graph */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div>
              <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-brand-600 animate-pulse" />
                <span>Historical Temperature &amp; Moisture Curves (Last 6 Hours)</span>
              </h3>
            </div>
            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-bold">TUNNEL PROBE S-105</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMoist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                <Area type="monotone" dataKey="temp" stroke="#ef4444" fillOpacity={1} fill="url(#colorTemp)" name="Temperature (°C)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="moisture" stroke="#3b82f6" fillOpacity={1} fill="url(#colorMoist)" name="Moisture (%)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Alerts Summary */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3">
            Realtime Offline Alerts
          </h3>

          <div className="space-y-3">
            {sensors.filter(s => s.status !== "Online").map(s => (
              <div 
                key={s.id} 
                className={`p-3.5 border rounded-xl flex items-start gap-2.5 ${
                  s.status === "Offline" 
                    ? "bg-red-50 border-red-200 text-red-900" 
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <ShieldAlert className={`h-5 w-5 shrink-0 ${s.status === "Offline" ? "text-red-600" : "text-amber-600"}`} />
                <div className="text-xs space-y-0.5">
                  <span className="font-black font-mono">{s.id} - {s.name}</span>
                  <p className="opacity-90">{s.location}</p>
                  <div className="pt-1.5 flex items-center gap-1.5 font-bold">
                    <span>STATUS: {s.status.toUpperCase()}</span>
                    <span>•</span>
                    <button 
                      onClick={() => handleCalibrate(s.id)}
                      className="underline font-extrabold cursor-pointer text-[11px]"
                    >
                      Calibrate Node
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {sensors.filter(s => s.status !== "Online").length === 0 && (
              <div className="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto mb-1.5" />
                <span className="text-xs font-semibold">All IoT probe nodes are synchronized and reporting online</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sensor Inventory Grid */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 mb-4">
          Active Environmental Transmitters
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sensors.map(s => {
            const isOnline = s.status === "Online";
            const isOffline = s.status === "Offline";

            return (
              <div key={s.id} className="p-4 border border-slate-200 rounded-xl space-y-3 bg-slate-50/20">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 font-mono">{s.id}</span>
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{s.name}</h4>
                    <span className="text-[9px] text-slate-500 font-medium block">{s.location}</span>
                  </div>

                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    isOnline 
                      ? "bg-emerald-100 text-emerald-800" 
                      : isOffline 
                        ? "bg-red-100 text-red-800" 
                        : "bg-amber-100 text-amber-800"
                  }`}>
                    {s.status}
                  </span>
                </div>

                <div className="flex items-baseline justify-between border-t border-slate-100 pt-2.5">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">Reading</span>
                    <span className="font-mono text-base font-black text-slate-900">
                      {isOffline ? "---" : `${s.currentValue} ${s.unit}`}
                    </span>
                  </div>

                  <button
                    onClick={() => handleCalibrate(s.id)}
                    className="px-2.5 py-1 text-[10px] font-bold border border-slate-200 hover:bg-slate-50 rounded text-slate-700 flex items-center gap-1 bg-white"
                  >
                    <Sliders className="h-3 w-3 text-slate-500" />
                    <span>Calibrate</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- CALIBRATION INTERMEDIATE MODAL --- */}
      {calibratingId && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-xl relative">
            <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 mb-4">
              Calibrate Sensor Node {calibratingId}
            </h3>

            <div className="space-y-4 text-xs">
              <p className="text-slate-500 leading-normal">
                Calibration adjusts for analog resistance shifts. Input a positive or negative scale offset to match calibrated master standard meters.
              </p>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Calibration Scale Offset</label>
                <input
                  type="number"
                  step="0.01"
                  value={calibrationOffset}
                  onChange={(e) => setCalibrationOffset(parseFloat(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setCalibratingId(null)}
                  className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveCalibration}
                  className="px-4 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded shadow-xs"
                >
                  Save Calibration Offset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
