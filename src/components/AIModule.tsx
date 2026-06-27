import React, { useState } from "react";
import { 
  Sparkles, Brain, Cpu, TrendingUp, HelpCircle, 
  RefreshCw, CheckCircle, ShieldAlert, Thermometer, Droplets 
} from "lucide-react";

export default function AIModule() {
  const [loading, setLoading] = useState(false);
  const [modelTuned, setModelTuned] = useState(false);

  // Predictions Database
  const predictions = [
    { title: "Yield Prediction", value: "24.5 Tons finished compost", confidence: "94% confidence rate", desc: "Based on current heap bagasse age, wetting pH values, and raw manure ratios." },
    { title: "Moisture Curve Forecast", value: "Optimal (will hit 73.2% in tunnel loading)", confidence: "91% confidence rate", desc: "Predicts final mixing moisture values using sensor telemetry." },
    { title: "Delay Prediction", value: "0 hours delay expected", confidence: "98% confidence rate", desc: "Analyzes primary bunker temperatures and aeration timelines." },
    { title: "Batch Health Score", value: "98 / 100 (Excellent)", confidence: "99% confidence rate", desc: "Holistic score evaluating moisture limits, chemical additives, and height validation." },
    { title: "Tunnel Pasteurization Optimization", value: "12 Hours Heating, 18 Hours Conditioning recommended", confidence: "87% confidence rate", desc: "AI-adjusted timers to save fuel while ensuring pathogen pasteurization." },
    { title: "Inventory Forecasting", value: "Order Gypsum within 5 days", confidence: "95% confidence rate", desc: "Calculates material depletion rates from planned batches." },
    { title: "Anomaly Detection", value: "No anomalies detected (0.02 risk factor)", confidence: "99.8% confidence rate", desc: "Monitors real-time offline sensors and out-of-bounds temperature spikes." }
  ];

  const handleTuneModels = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setModelTuned(true);
      alert("Hyperparameters tuned! Pre-trained neural nets synchronized with local telemetry sensor data.");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">AI Co-pilot &gt; Smart Composting Analytics</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">AI Ready Copilot &amp; Predictions</h1>
        <p className="text-xs text-slate-500 mt-0.5">Architectural gateway for future AI models (Module 23). Connects local telemetry to neural forecasting models for yield and moisture optimization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Tuning panel */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Brain className="h-5 w-5 text-brand-600 animate-pulse" />
            <h3 className="font-display font-black text-sm text-slate-900">Neural Network Orchestration</h3>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-slate-500">
            <p>
              MushroomOS utilizes modular AI adapters. Sensors feed real-time values (pH, EC, core temperature) directly to regression and classification neural nets.
            </p>
            <p>
              Triggering a tune updates weight models to match local facility parameters (humidity, raw crop species).
            </p>

            <button
              onClick={handleTuneModels}
              disabled={loading}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Re-tuning Models..." : "Re-tune Prediction Models"}</span>
            </button>

            {modelTuned && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 font-bold flex items-center gap-1.5 text-[11px]">
                <CheckCircle className="h-4 w-4" />
                <span>Models tuned to PK-COMP-1 local sensors</span>
              </div>
            )}
          </div>
        </div>

        {/* AI Predictions Displays */}
        <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
          <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-1.5">
            <Sparkles className="h-4.5 w-4.5 text-brand-500" />
            <span>AI Predictive Placeholders &amp; Services</span>
          </h3>

          <div className="space-y-4">
            {predictions.map((p, idx) => (
              <div key={idx} className="p-4 border border-slate-200 rounded-xl bg-slate-55/30 hover:bg-slate-50 transition-all flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1 text-xs max-w-md">
                  <h4 className="font-black text-slate-850 font-display">{p.title}</h4>
                  <p className="text-slate-500 leading-normal">{p.desc}</p>
                  <p className="font-mono text-xs font-black text-slate-900 pt-1 flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                    <span>FORECAST: {p.value}</span>
                  </p>
                </div>

                <span className="text-[10px] font-mono bg-brand-50 text-brand-700 px-2.5 py-1 rounded-full font-bold self-start">
                  {p.confidence}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
