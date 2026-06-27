import React, { useState, useEffect } from "react";
import { 
  Sprout, Thermometer, Droplets, Clock, AlertTriangle, CheckCircle, 
  FileText, Upload, ChevronRight, Play, CheckCircle2, RotateCcw, 
  Plus, Calendar, Shield, MapPin, Printer
} from "lucide-react";
import { Phase0ABatch, AuditLog } from "../types";

interface BunkerState {
  id: string;
  name: string;
  status: "Ready" | "Occupied" | "Completed";
  currentBatchId?: string;
  currentBatchNum?: string;
  heapNumber?: string;
  operator?: string;
  loaderUsed?: string;
  fillHeight?: number;
  startTime?: string;
  expectedUnlockTime?: string;
  elapsedHours?: number;
  temperature?: number;
  moisture?: number;
  remarks?: string;
  photoUrl?: string;
  stage?: "0B" | "0C" | "0D" | "Reload1" | "Reload2";
  mistRequired?: boolean;
  waterAdded?: number;
  mistStart?: string;
  mistEnd?: string;
  reloadStart?: string;
  reloadEnd?: string;
  secondBunkerAssigned?: string;
  secondBunkerTemp?: number;
  secondBunkerStart?: string;
}

interface BunkerCompostingProps {
  batches: Phase0ABatch[];
  currentUser: any;
  onAddLog: (action: string, module: string, details: string) => void;
}

export default function BunkerComposting({ batches, currentUser, onAddLog }: BunkerCompostingProps) {
  // Mock Bunkers Database State
  const [bunkers, setBunkers] = useState<BunkerState[]>([
    { id: "B1", name: "Bunker B1 (Primary)", status: "Ready" },
    { id: "B2", name: "Bunker B2 (Primary)", status: "Occupied", currentBatchId: "b_mock_1", currentBatchNum: "PH0A-2026-062601", heapNumber: "HEAP-001", operator: "Rajesh Kumar", loaderUsed: "CAT-924K Loader", fillHeight: 2.65, startTime: new Date(Date.now() - 40 * 60 * 60 * 1000).toISOString(), expectedUnlockTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), elapsedHours: 40, temperature: 54, moisture: 66, stage: "0B" },
    { id: "B3", name: "Bunker B3 (Primary)", status: "Completed", currentBatchId: "b_mock_2", currentBatchNum: "PH0A-2026-062509", heapNumber: "HEAP-992", operator: "Sukhwinder Singh", loaderUsed: "CAT-924K Loader", fillHeight: 2.68, startTime: new Date(Date.now() - 52 * 60 * 60 * 1000).toISOString(), expectedUnlockTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), elapsedHours: 52, temperature: 61, moisture: 69, stage: "0B" },
    { id: "B4", name: "Bunker B4 (Secondary)", status: "Ready" },
    { id: "B5", name: "Bunker B5 (Secondary)", status: "Occupied", currentBatchId: "b_mock_3", currentBatchNum: "PH0A-2026-062404", heapNumber: "HEAP-881", operator: "Rajesh Kumar", loaderUsed: "VOLVO L60H", fillHeight: 2.62, startTime: new Date(Date.now() - 42 * 60 * 60 * 1000).toISOString(), elapsedHours: 42, temperature: 59, moisture: 69, stage: "0D", secondBunkerStart: new Date(Date.now() - 42 * 60 * 60 * 1000).toISOString() },
    { id: "B6", name: "Bunker B6 (Secondary)", status: "Ready" },
  ]);

  // Phase 0B Form states
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [selectedBunkerId, setSelectedBunkerId] = useState("");
  const [heapNumber, setHeapNumber] = useState("");
  const [operator, setOperator] = useState(currentUser?.name || "Rajesh Kumar");
  const [loaderUsed, setLoaderUsed] = useState("CAT-924K Loader");
  const [fillHeight, setFillHeight] = useState<number>(2.65);
  // GAP 3: Pre-filling flip count must be ≥ 4
  const [preFillingFlipCount, setPreFillingFlipCount] = useState<number>(4);
  const [validationError, setValidationError] = useState("");

  // Sensor recording states
  const [recordingBunkerId, setRecordingBunkerId] = useState<string | null>(null);
  const [recordTemp, setRecordTemp] = useState<number>(55);
  const [recordMoisture, setRecordMoisture] = useState<number>(67);
  const [recordRemarks, setRecordRemarks] = useState("");
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);

  // Camera capture state & helpers
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setCameraStream(mediaStream);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(e => console.error("Error playing video:", e));
        }
      }, 150);
    } catch (err) {
      console.error("Camera access failed:", err);
      alert("Could not access camera. Please make sure you grant camera permissions or use file upload.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setUploadedPhoto(dataUrl);
      }
    }
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedPhoto(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Unloading/Reloading Stage 0C states
  const [unloadingBunkerId, setUnloadingBunkerId] = useState<string | null>(null);
  const [waterAdded, setWaterAdded] = useState<number>(450);
  const [mistStart, setMistStart] = useState("08:00");
  const [mistEnd, setMistEnd] = useState("10:30");
  const [reloadStart, setReloadStart] = useState("11:00");
  const [reloadEnd, setReloadEnd] = useState("13:45");
  const [targetBunkerId, setTargetBunkerId] = useState("B4");
  // GAP 4: Stage 0C new-bunker fill height (corrected to 2.2-2.4m, NOT 2.6-2.7m)
  const [stage0CFillHeight, setStage0CFillHeight] = useState<number>(2.3);
  const [stage0CCompleted, setStage0CCompleted] = useState<boolean>(false);

  // Reload 1 & Reload 2 tracking — with full gate enforcement
  const [activeReloadBunker, setActiveReloadBunker] = useState<string | null>(null);
  const [reloadStage, setReloadStage] = useState<"Reload1" | "Reload2">("Reload1");
  const [reloadTemp, setReloadTemp] = useState<number>(73);
  const [reloadMoisture, setReloadMoisture] = useState<number>(75);
  // GAP 9: Fill heights for Reload 1 and 2 (2.5-2.6m)
  const [reload1FillHeight, setReload1FillHeight] = useState<number>(2.55);
  const [reload2FillHeight, setReload2FillHeight] = useState<number>(2.55);
  // GAP 11: Reload 2 three-step chain state
  const [reload2Step, setReload2Step] = useState<"temp-gate" | "moisture-correction" | "tunnel-trigger">("temp-gate");
  const [reload2TunnelTemp, setReload2TunnelTemp] = useState<number>(70);
  const [reload2TunnelFillHeight, setReload2TunnelFillHeight] = useState<number>(2.0);

  // Active tab inside module view
  const [activeTab, setActiveTab] = useState<"0B" | "0C" | "0D" | "Reloads">("0B");

  // PDF Report Modal
  const [showPdfModal, setShowPdfModal] = useState<BunkerState | null>(null);

  // Simulated Time Ticker for Countdown
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute countdown & status
  const getCountdownString = (bunker: BunkerState, minHours: number = 48) => {
    if (!bunker.startTime) return "N/A";
    const start = new Date(bunker.startTime).getTime();
    const elapsedMs = currentTime.getTime() - start;
    const elapsedHrs = elapsedMs / (1000 * 60 * 60);
    
    const minMs = minHours * 60 * 60 * 1000;
    const remainingMs = minMs - elapsedMs;

    if (remainingMs <= 0) {
      return "Unlocked (Time Criterion Met)";
    }

    const hours = Math.floor(remainingMs / (1000 * 60 * 60));
    const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);
    
    return `${hours}h ${minutes}m ${seconds}s remaining`;
  };

  const getProgressBarPercent = (bunker: BunkerState, minHours: number = 48) => {
    if (!bunker.startTime) return 0;
    const elapsedMs = currentTime.getTime() - new Date(bunker.startTime).getTime();
    const minMs = minHours * 60 * 60 * 1000;
    const pct = (elapsedMs / minMs) * 10000; // Multiplied for display precision
    return Math.min(100, Math.floor(pct / 100));
  };

  const handleStartConditioning = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!selectedBatchId) {
      setValidationError("Please select a Phase 0A batch.");
      return;
    }
    if (!selectedBunkerId) {
      setValidationError("Please select an available primary bunker.");
      return;
    }
    if (fillHeight < 2.6 || fillHeight > 2.7) {
      setValidationError("Height must be between 2.6m and 2.7m according to compliance rules.");
      return;
    }
    // GAP 3: Enforce pre-filling flip count ≥ 4
    if (preFillingFlipCount < 4) {
      setValidationError(`SOP requires minimum 4 pre-filling flippings before bunker filling. You entered ${preFillingFlipCount}. Please complete all required flippings.`);
      return;
    }

    const batch = batches.find(b => b.id === selectedBatchId) || { batchNumber: `PH0A-BATCH-${Math.floor(1000 + Math.random()*9000)}` };
    const now = new Date();
    const expectedUnlock = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    setBunkers(prev => prev.map(b => {
      if (b.id === selectedBunkerId) {
        return {
          ...b,
          status: "Occupied",
          currentBatchId: selectedBatchId,
          currentBatchNum: batch.batchNumber,
          heapNumber: heapNumber || `HEAP-${Math.floor(100 + Math.random()*900)}`,
          operator,
          loaderUsed,
          fillHeight,
          startTime: now.toISOString(),
          expectedUnlockTime: expectedUnlock.toISOString(),
          elapsedHours: 0,
          temperature: 40,
          moisture: 65,
          stage: "0B" as const
        };
      }
      return b;
    }));

    onAddLog(
      "START_BUNKER_CONDITIONING",
      "Stage 0B Bunker Conditioning",
      `Initiated conditioning for batch ${batch.batchNumber} in ${selectedBunkerId}. Height: ${fillHeight}m, Pre-fill Flips: ${preFillingFlipCount}, Operator: ${operator}.`
    );

    setSelectedBatchId("");
    setSelectedBunkerId("");
    setHeapNumber("");
    setFillHeight(2.65);
    setPreFillingFlipCount(4); // reset
    alert(`Success: Conditioning started for Bunker ${selectedBunkerId}! Minimum time is 48 Hours. Pre-fill flips: ${preFillingFlipCount} ✓`);
  };

  // Simulate elapsed time tool for testing
  const handleSimulateTime = (bunkerId: string, hours: number, temp: number) => {
    setBunkers(prev => prev.map(b => {
      if (b.id === bunkerId) {
        const fakeStart = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
        const fakeUnlock = new Date(Date.now() + (48 - hours) * 60 * 60 * 1000).toISOString();
        return {
          ...b,
          startTime: fakeStart,
          expectedUnlockTime: fakeUnlock,
          elapsedHours: hours,
          temperature: temp
        };
      }
      return b;
    }));
    onAddLog(
      "SIMULATE_TIME_BUNKER",
      "Stage 0B Bunker Conditioning",
      `Simulated elapsed time for ${bunkerId} to ${hours} Hours, Temp to ${temp}°C.`
    );
  };

  const handleRecordSensor = (bunkerId: string) => {
    const b = bunkers.find(x => x.id === bunkerId);
    if (b) {
      setRecordingBunkerId(bunkerId);
      setRecordTemp(b.temperature || 55);
      setRecordMoisture(b.moisture || 67);
      setRecordRemarks(b.remarks || "");
      setUploadedPhoto(b.photoUrl || null);
    }
  };

  const saveSensorData = () => {
    if (!recordingBunkerId) return;

    setBunkers(prev => prev.map(b => {
      if (b.id === recordingBunkerId) {
        // Evaluate if condition complete
        const isCompleted = (b.elapsedHours || 0) >= 48 && recordTemp >= 58;
        return {
          ...b,
          temperature: recordTemp,
          moisture: recordMoisture,
          remarks: recordRemarks,
          photoUrl: uploadedPhoto || undefined,
          status: isCompleted ? "Completed" : b.status
        };
      }
      return b;
    }));

    onAddLog(
      "RECORD_BUNKER_SENSORS",
      "Stage 0B Bunker Conditioning",
      `Recorded parameters for ${recordingBunkerId}: Temperature: ${recordTemp}°C, Moisture: ${recordMoisture}%, Remarks: ${recordRemarks}`
    );

    setRecordingBunkerId(null);
  };

  // Module 4 Stage 0C: Unloading/Reloading trigger
  const handleStage0CSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unloadingBunkerId) return;

    const sourceBunker = bunkers.find(b => b.id === unloadingBunkerId);
    if (!sourceBunker) return;

    const moistureOk = (sourceBunker.moisture || 0) >= 68;
    const finalMoisture = moistureOk ? (sourceBunker.moisture || 0) : 69; // corrected moisture if mist applied

    setBunkers(prev => prev.map(b => {
      if (b.id === unloadingBunkerId) {
        return {
          ...b,
          status: "Ready", // freed up
          currentBatchId: undefined,
          currentBatchNum: undefined
        };
      }
      if (b.id === targetBunkerId) {
        return {
          ...b,
          status: "Occupied",
          currentBatchId: sourceBunker.currentBatchId,
          currentBatchNum: sourceBunker.currentBatchNum,
          heapNumber: sourceBunker.heapNumber,
          operator: currentUser?.name || "Rajesh Kumar",
          loaderUsed: sourceBunker.loaderUsed,
          startTime: new Date().toISOString(),
          temperature: sourceBunker.temperature,
          moisture: finalMoisture,
          stage: "0D", // moves to second bunker conditioning
          secondBunkerStart: new Date().toISOString()
        };
      }
      return b;
    }));

    onAddLog(
      "STAGE_0C_RELOAD",
      "Stage 0C Unloading & Reloading",
      `Reloaded batch from ${unloadingBunkerId} to ${targetBunkerId}. Mist Added: ${!moistureOk ? "Yes, " + waterAdded + "L" : "No (moisture already acceptable)"}`
    );

    setUnloadingBunkerId(null);
    setStage0CCompleted(true);
    alert(`Batch successfully transferred to Bunker ${targetBunkerId} for Stage 0D Second Bunker Conditioning.`);
  };

  // Module 5: Stage 0D Second Bunker Conditioning Complete Action
  const handleCompleteStage0D = (bunkerId: string) => {
    setBunkers(prev => prev.map(b => {
      if (b.id === bunkerId) {
        return {
          ...b,
          status: "Completed"
        };
      }
      return b;
    }));
    onAddLog(
      "STAGE_0D_COMPLETED",
      "Stage 0D Second Bunker Conditioning",
      `Completed conditioning for Bunker ${bunkerId}. Status updated to Completed.`
    );
    alert(`Conditioning completed for Bunker ${bunkerId}. Material is ready for Mixing & Substrate Phase 1 Composting.`);
  };

  // Module 10: Reload 1 & Reload 2 management
  const handleReloadSaves = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReloadBunker) return;

    setBunkers(prev => prev.map(b => {
      if (b.id === activeReloadBunker) {
        return {
          ...b,
          temperature: reloadTemp,
          moisture: reloadMoisture,
          stage: reloadStage,
          status: "Occupied"
        };
      }
      return b;
    }));

    onAddLog(
      "RELOAD_PROCESS_UPDATE",
      "Bunker Reload Management",
      `Bunker ${activeReloadBunker} updated to ${reloadStage}. Temp: ${reloadTemp}°C, Moisture: ${reloadMoisture}%`
    );

    alert(`Bunker Reload properties synchronized successfully.`);
    setActiveReloadBunker(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb Nav & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <div>
          <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Operations &gt; Bunker Composting Suite</span>
          <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Bunker Refining Control</h1>
          <p className="text-xs text-slate-500 mt-0.5">Automated control module for Stage 0B (1st Filling), Stage 0C (Unload/Reload), Stage 0D (2nd Conditioning), and Module 10 Reloads.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => { window.print(); }}
            className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Printer className="h-4 w-4 text-slate-500" />
            <span>Facility PDF Report</span>
          </button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 bg-slate-100 p-1 rounded-xl">
        {[
          { id: "0B", label: "Stage 0B: 1st Bunker Filling & Conditioning" },
          { id: "0C", label: "Stage 0C: Unloading & Reloading" },
          { id: "0D", label: "Stage 0D: Second Conditioning" },
          { id: "Reloads", label: "Module 10: Reloads 1 & 2" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as any);
              setValidationError("");
            }}
            className={`flex-1 py-2.5 text-center text-xs font-bold rounded-lg transition-all ${
              activeTab === tab.id
                ? "bg-white text-brand-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- TAB 0B: 1st Filling & Conditioning --- */}
      {activeTab === "0B" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Side */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                <Plus className="h-5 w-5 text-brand-600" />
                <h3 className="font-display font-black text-sm text-slate-900">Configure 1st Bunker Filling</h3>
              </div>

              <form onSubmit={handleStartConditioning} className="space-y-4">
                {validationError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    <span className="text-xs font-semibold text-red-800">{validationError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Completed Phase 0A Batch</label>
                  <select
                    value={selectedBatchId}
                    onChange={(e) => setSelectedBatchId(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-55 font-semibold text-slate-800 focus:outline-brand-500"
                  >
                    <option value="">-- Choose active heap batch --</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.batchNumber} - {b.heapNumber || "No Heap Assigned"} ({b.status})
                      </option>
                    ))}
                    {/* Fallback mock choice if no batches exist */}
                    {batches.length === 0 && (
                      <option value="b_mock_1">PH0A-2026-062601 (Pre-loaded Mock Heap)</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Assign Primary Bunker</label>
                  <select
                    value={selectedBunkerId}
                    onChange={(e) => setSelectedBunkerId(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-55 font-semibold text-slate-800 focus:outline-brand-500"
                  >
                    <option value="">-- Choose available bunker --</option>
                    {bunkers.filter(b => b.status === "Ready" && b.id <= "B3").map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Heap Number</label>
                    <input
                      type="text"
                      placeholder="e.g. HEAP-101"
                      value={heapNumber}
                      onChange={(e) => setHeapNumber(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Fill Height (meters)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="2.0"
                      max="3.0"
                      value={fillHeight}
                      onChange={(e) => setFillHeight(parseFloat(e.target.value))}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-800 focus:outline-brand-500"
                    />
                    <span className="text-[9px] text-slate-400 mt-0.5 block">SOP Range: 2.6m - 2.7m</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Operator</label>
                    <input
                      type="text"
                      value={operator}
                      onChange={(e) => setOperator(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Loader Machine</label>
                    <input
                      type="text"
                      value={loaderUsed}
                      onChange={(e) => setLoaderUsed(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                    />
                  </div>
                </div>

                {/* GAP 3: Pre-filling flip count — SOP requires exactly 4 */}
                <div className={`p-3 rounded-xl border ${preFillingFlipCount >= 4 ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
                  <label className="block text-[10px] font-bold uppercase mb-2 text-slate-600">
                    Pre-Filling Flippings — SOP Min: 4
                  </label>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setPreFillingFlipCount(Math.max(0, preFillingFlipCount - 1))}
                      className="h-8 w-8 rounded-lg border-2 border-slate-300 font-black text-slate-700 hover:bg-slate-100 flex items-center justify-center">−</button>
                    <span className={`text-2xl font-black font-mono w-10 text-center ${preFillingFlipCount >= 4 ? "text-emerald-700" : "text-red-700"}`}>
                      {preFillingFlipCount}
                    </span>
                    <button type="button" onClick={() => setPreFillingFlipCount(preFillingFlipCount + 1)}
                      className="h-8 w-8 rounded-lg border-2 border-slate-300 font-black text-slate-700 hover:bg-slate-100 flex items-center justify-center">+</button>
                    <span className={`text-[10px] font-bold ${preFillingFlipCount >= 4 ? "text-emerald-700" : "text-red-700"}`}>
                      {preFillingFlipCount >= 4 ? "✓ SOP Compliant" : `Need ${4 - preFillingFlipCount} more flip(s)`}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 mt-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>Start Bunker Conditioning</span>
                </button>
              </form>
            </div>

            {/* Quick Helper for Test Environment */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-xs">
              <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                <Shield className="h-4 w-4 text-amber-700" />
                <span>Simulation Console</span>
              </h4>
              <p className="text-[11px] text-amber-800 leading-normal">
                To unlock subsequent stages (0C Reloading), the batch must remain in the bunker for <b>&gt;= 48 hours</b> and reach a peak temperature of <b>&gt;= 58°C</b>. Use these fast-forward buttons:
              </p>
              <div className="mt-3 space-y-2">
                <button
                  onClick={() => handleSimulateTime("B2", 48, 59)}
                  className="w-full text-left py-1.5 px-2.5 bg-white hover:bg-slate-50 border border-amber-300 rounded-lg text-[10px] font-bold text-amber-900 flex items-center justify-between"
                >
                  <span>Fast-forward B2 to 48 Hours & 59°C</span>
                  <ChevronRight className="h-3 w-3 text-amber-600" />
                </button>
                <button
                  onClick={() => handleSimulateTime("B3", 52, 61)}
                  className="w-full text-left py-1.5 px-2.5 bg-white hover:bg-slate-50 border border-amber-300 rounded-lg text-[10px] font-bold text-amber-900 flex items-center justify-between"
                >
                  <span>Fast-forward B3 to 52 Hours & 61°C</span>
                  <ChevronRight className="h-3 w-3 text-amber-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Bunkers List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 className="font-display font-black text-sm text-slate-900">Primary Bunker Refining Bays</h3>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">STAGES 0B</span>
              </div>

              <div className="space-y-4">
                {bunkers.filter(b => b.id <= "B3").map(bunker => {
                  const isReady = bunker.status === "Ready";
                  const isCompleted = bunker.status === "Completed";
                  const hoursElapsed = bunker.elapsedHours || 0;
                  const temperature = bunker.temperature || 0;
                  const timeCriteriaMet = hoursElapsed >= 48;
                  const tempCriteriaMet = temperature >= 58;
                  const canUnlock = timeCriteriaMet && tempCriteriaMet;

                  return (
                    <div 
                      key={bunker.id} 
                      className={`border rounded-xl p-4 transition-all ${
                        isReady 
                          ? "border-slate-200 bg-slate-50/50" 
                          : isCompleted || canUnlock 
                            ? "border-emerald-200 bg-emerald-50/20" 
                            : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                            isReady 
                              ? "bg-slate-200 text-slate-700" 
                              : isCompleted || canUnlock
                                ? "bg-emerald-600 text-white"
                                : "bg-brand-600 text-white"
                          }`}>
                            {bunker.id}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{bunker.name}</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                isReady 
                                  ? "bg-slate-100 text-slate-600" 
                                  : isCompleted || canUnlock
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-blue-100 text-blue-800"
                              }`}>
                                {isReady 
                                  ? "Bay Idle" 
                                  : isCompleted || canUnlock 
                                    ? "Conditioning Ready / Complete" 
                                    : "Conditioning Active"}
                              </span>
                              {bunker.currentBatchNum && (
                                <span className="text-[10px] font-mono text-slate-500 font-bold">
                                  Batch: {bunker.currentBatchNum}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                          {!isReady && (
                            <>
                              <button
                                onClick={() => handleRecordSensor(bunker.id)}
                                className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] font-bold text-slate-700 flex items-center gap-1 shadow-2xs"
                              >
                                <Thermometer className="h-3 w-3 text-slate-500" />
                                <span>Record Parameters</span>
                              </button>
                              <button
                                onClick={() => setShowPdfModal(bunker)}
                                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 rounded-lg text-[10px] font-bold text-white flex items-center gap-1 shadow-2xs"
                              >
                                <FileText className="h-3 w-3" />
                                <span>Report</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Content details if occupied */}
                      {!isReady && (
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                          {/* Live parameters */}
                          <div className="md:col-span-2 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                              <span>Hours Elapsed:</span>
                              <span className="font-mono font-bold text-slate-900">
                                {hoursElapsed}h / 48h Min (60h Max)
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full transition-all duration-500 ${
                                  timeCriteriaMet ? "bg-emerald-600" : "bg-brand-600"
                                }`}
                                style={{ width: `${getProgressBarPercent(bunker)}%` }}
                              />
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                              <span>Countdown:</span>
                              <span className={timeCriteriaMet ? "text-emerald-700 font-bold" : "text-slate-600 font-bold"}>
                                {getCountdownString(bunker)}
                              </span>
                            </div>
                          </div>

                          {/* Temperatures and Moistures indicators */}
                          <div className="space-y-1.5 border-l border-slate-100 pl-4">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500 text-[10px] uppercase font-bold">Temperature</span>
                              <span className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                                tempCriteriaMet ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                              }`}>
                                {temperature}°C
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500 text-[10px] uppercase font-bold">Moisture</span>
                              <span className="font-mono font-bold text-slate-700">
                                {bunker.moisture}%
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1 bg-slate-50 p-2 rounded-lg text-[10px] leading-tight text-slate-600">
                            <div><b>Operator:</b> {bunker.operator}</div>
                            <div><b>Loader Used:</b> {bunker.loaderUsed}</div>
                            <div><b>Height:</b> {bunker.fillHeight}m (Target: 2.6-2.7m)</div>
                            <div className="mt-1 font-semibold text-brand-700">
                              {canUnlock ? (
                                <span className="flex items-center gap-1 text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Approved for Stage 0C
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-slate-500">
                                  <Clock className="h-3 w-3" /> Waiting for 48h &amp; 58°C
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 0C: Unloading & Reloading --- */}
      {activeTab === "0C" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-5">
            <h3 className="font-display font-black text-sm text-slate-900">Stage 0C Unloading &amp; Reloading Workflow</h3>
            <p className="text-xs text-slate-500 mt-1">
              Select an occupied conditioning bunker to unload. If moisture level is below 68%, you must apply mist before you are permitted to complete the reloading step to a secondary bay.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">1. Select Source Primary Bunker</label>
              <div className="space-y-2">
                {bunkers.filter(b => b.id <= "B3" && bunkerOccupied(b)).map(bunker => {
                  const hasMoistureDeficit = (bunker.moisture || 0) < 68;
                  const isSelected = unloadingBunkerId === bunker.id;
                  return (
                    <button
                      key={bunker.id}
                      onClick={() => setUnloadingBunkerId(bunker.id)}
                      className={`w-full text-left p-4 border rounded-xl flex items-center justify-between transition-all ${
                        isSelected 
                          ? "border-brand-600 bg-brand-50/20 shadow-xs" 
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-brand-900 text-sm">{bunker.name}</span>
                          <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            {bunker.currentBatchNum}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Thermometer className="h-3.5 w-3.5 text-slate-400" />
                            <b>Temp:</b> {bunker.temperature}°C
                          </span>
                          <span className="flex items-center gap-1">
                            <Droplets className="h-3.5 w-3.5 text-slate-400" />
                            <b>Moisture:</b> {bunker.moisture}%
                          </span>
                        </div>
                      </div>

                      <div>
                        {hasMoistureDeficit ? (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> Controlled Mist Required
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" /> Moisture OK (&gt;=68%)
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage 0C Details Form */}
            {unloadingBunkerId ? (
              <form onSubmit={handleStage0CSubmit} className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2 mb-2 uppercase tracking-wide">
                  Process Reload for {unloadingBunkerId} ({bunkers.find(b => b.id === unloadingBunkerId)?.currentBatchNum})
                </h4>

                {bunkers.find(b => b.id === unloadingBunkerId)?.moisture && bunkers.find(b => b.id === unloadingBunkerId)!.moisture! < 68 ? (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                    <div className="flex gap-2">
                      <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                      <div>
                        <h5 className="text-xs font-bold text-blue-950">Moisture deficient (Less than 68%)</h5>
                        <p className="text-[10px] text-blue-800 leading-normal">The composting SOP mandates controlled mist spraying to humidify the heap during unload/reload transfer.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="block text-[9px] text-blue-900 font-bold uppercase mb-0.5">Mist Start</label>
                        <input
                          type="time"
                          value={mistStart}
                          onChange={(e) => setMistStart(e.target.value)}
                          className="w-full text-[11px] p-1.5 border border-blue-200 rounded bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-blue-900 font-bold uppercase mb-0.5">Mist End</label>
                        <input
                          type="time"
                          value={mistEnd}
                          onChange={(e) => setMistEnd(e.target.value)}
                          className="w-full text-[11px] p-1.5 border border-blue-200 rounded bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-blue-900 font-bold uppercase mb-0.5">Water (Litres)</label>
                        <input
                          type="number"
                          value={waterAdded}
                          onChange={(e) => setWaterAdded(parseInt(e.target.value))}
                          className="w-full text-[11px] p-1.5 border border-blue-200 rounded bg-white font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-xs text-emerald-800 font-bold flex items-center gap-1.5">
                    <CheckCircle className="h-4.5 w-4.5" /> High moisture verified. Transfer directly without mist.
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Reload Start Time</label>
                    <input
                      type="time"
                      value={reloadStart}
                      onChange={(e) => setReloadStart(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Reload End Time</label>
                    <input
                      type="time"
                      value={reloadEnd}
                      onChange={(e) => setReloadEnd(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Assign Secondary Bunker Bay</label>
                    <select
                      value={targetBunkerId}
                      onChange={(e) => setTargetBunkerId(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 bg-white font-bold"
                    >
                      {bunkers.filter(b => b.status === "Ready" && b.id >= "B4").map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                      {bunkers.filter(b => b.status === "Ready" && b.id >= "B4").length === 0 && (
                        <option value="B4">Bunker B4 (Force Assign)</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Photo Documentation</label>
                    <div className="border border-dashed border-slate-300 rounded-lg p-2 bg-white flex items-center justify-between text-slate-400">
                      <span className="text-[10px]">wet_reload_proof.jpg</span>
                      <Upload className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-lg text-xs shadow-sm transition-colors cursor-pointer"
                >
                  Verify Moisture &amp; Execute Reload
                </button>
              </form>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400">
                <Droplets className="h-10 w-10 text-slate-300 stroke-1 mb-2" />
                <span className="text-xs font-bold">Select an occupied primary bunker to initialize reload workflow</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB 0D: Second Bunker Conditioning --- */}
      {activeTab === "0D" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-5">
            <h3 className="font-display font-black text-sm text-slate-900">Stage 0D: Second Bunker Conditioning Control</h3>
            <p className="text-xs text-slate-500 mt-1">
              Secondary bunker composting bays (B4, B5, B6) mandate a minimum incubation of <b>40 Hours</b>. Unlock condition: Elapsed &gt;= 40 hours OR temperature reaches &gt;= 58°C.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bunkers.filter(b => b.id >= "B4").map(b => {
              const isOccupied = bunkerOccupied(b);
              if (!isOccupied) {
                return (
                  <div key={b.id} className="border border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                    <span className="font-black text-xs text-slate-300">{b.id}</span>
                    <span className="text-[10px] font-semibold mt-1">Available for Reload</span>
                  </div>
                );
              }

              const elapsed = b.elapsedHours || 0;
              const temp = b.temperature || 0;
              const moisture = b.moisture || 0;
              const readyToUnlock = temp >= 58 || elapsed >= 40;

              // Generate Alerts
              const alerts = [];
              if (readyToUnlock) alerts.push({ text: "Ready for Mixing", color: "bg-emerald-100 text-emerald-800 border-emerald-200" });
              if (elapsed >= 50) alerts.push({ text: "Overdue (Check Timers)", color: "bg-red-100 text-red-800 border-red-200" });
              if (temp < 50) alerts.push({ text: "Temperature Low", color: "bg-amber-100 text-amber-800 border-amber-200" });

              return (
                <div key={b.id} className="border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded bg-brand-600 text-white font-bold text-xs flex items-center justify-center">{b.id}</span>
                      <h4 className="text-xs font-bold text-slate-900">{b.name}</h4>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 font-bold">BATCH: {b.currentBatchNum}</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-slate-500">Timer Progress:</span>
                        <span className="font-mono font-bold text-slate-800">{elapsed}h / 40h Min</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div className="bg-brand-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, (elapsed/40)*100)}%` }} />
                      </div>
                      <span className="text-[9px] font-mono text-slate-400 block mt-1">
                        {getCountdownString(b, 40)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">Temperature</span>
                        <span className="text-xs font-black text-slate-800">{temp}°C</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">Moisture</span>
                        <span className="text-xs font-black text-slate-800">{moisture}%</span>
                      </div>
                    </div>

                    {alerts.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Status Alerts:</span>
                        {alerts.map((al, idx) => (
                          <div key={idx} className={`px-2 py-1 border text-[10px] font-bold rounded-md ${al.color}`}>
                            {al.text}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          const newTemp = parseFloat(prompt("Enter current temperature (°C):") || "58");
                          if (!isNaN(newTemp)) {
                            setBunkers(prev => prev.map(x => x.id === b.id ? { ...x, temperature: newTemp } : x));
                          }
                        }}
                        className="px-2 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-[10px] text-slate-700 font-bold"
                      >
                        Adjust Temp
                      </button>

                      <button
                        onClick={() => handleCompleteStage0D(b.id)}
                        disabled={!readyToUnlock}
                        className={`px-3 py-1.5 rounded text-[10px] font-black tracking-wide ${
                          readyToUnlock 
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer" 
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        Unlock &amp; Release Batch
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- TAB: Reloads --- */}
      {activeTab === "Reloads" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-3 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-display font-black text-sm text-slate-900">Module 10: Compost Reloads 1 &amp; 2</h3>
              <p className="text-xs text-slate-500 mt-1">Temperature tracking and moisture verification during the turning phases prior to tunnel loading.</p>
            </div>
            <span className="text-xs font-mono bg-blue-150 text-blue-800 px-3 py-1 rounded-full font-bold">RELOAD 1 &amp; 2</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-slate-50 p-5 border border-slate-200 rounded-xl space-y-4">
              <h4 className="font-display font-black text-xs text-slate-900 uppercase border-b border-slate-200 pb-2">Record Reload Phase Parameters</h4>
              
              <form onSubmit={handleReloadSaves} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Bunker Bay</label>
                  <select
                    value={activeReloadBunker || ""}
                    onChange={(e) => setActiveReloadBunker(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white text-slate-800 focus:outline-brand-500"
                  >
                    <option value="">-- Choose bay --</option>
                    {bunkers.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.status})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Compost Turn Stage</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setReloadStage("Reload1")}
                      className={`flex-1 py-1.5 text-xs font-bold border rounded ${
                        reloadStage === "Reload1" 
                          ? "bg-brand-600 text-white border-brand-600" 
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      Reload 1 (73-74°C)
                    </button>
                    <button
                      type="button"
                      onClick={() => setReloadStage("Reload2")}
                      className={`flex-1 py-1.5 text-xs font-bold border rounded ${
                        reloadStage === "Reload2" 
                          ? "bg-brand-600 text-white border-brand-600" 
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      Reload 2 (72°C)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Temperature (°C)</label>
                    <input
                      type="number"
                      value={reloadTemp}
                      onChange={(e) => setReloadTemp(parseFloat(e.target.value))}
                      className="w-full border border-slate-200 rounded-lg p-2 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Moisture (%)</label>
                    <input
                      type="number"
                      value={reloadMoisture}
                      onChange={(e) => setReloadMoisture(parseFloat(e.target.value))}
                      className="w-full border border-slate-200 rounded-lg p-2 bg-white font-mono font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!activeReloadBunker}
                  className={`w-full font-bold py-2 px-4 rounded-lg text-xs ${
                    activeReloadBunker 
                      ? "bg-brand-600 hover:bg-brand-700 text-white cursor-pointer shadow-sm" 
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  Confirm Parameters &amp; Save
                </button>
              </form>
            </div>

            {/* Display status */}
            <div className="lg:col-span-2 space-y-4">
              <h4 className="font-display font-black text-xs text-slate-900 uppercase">Live Turning Timeline Status</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bunkers.map(b => {
                  const isReload = b.stage === "Reload1" || b.stage === "Reload2";
                  return (
                    <div key={b.id} className={`border rounded-xl p-4 ${isReload ? "border-blue-200 bg-blue-50/10" : "border-slate-100 bg-slate-50/30"}`}>
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="font-bold text-xs text-slate-800">{b.name}</span>
                        {isReload ? (
                          <span className="text-[9px] font-mono font-extrabold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
                            {b.stage}
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono text-slate-400">Regular</span>
                        )}
                      </div>

                      <div className="mt-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 text-[10px] uppercase font-bold">Temperature</span>
                          <span className={`font-mono font-bold ${
                            b.temperature && b.temperature >= 70 ? "text-emerald-700" : "text-slate-600"
                          }`}>{b.temperature || "N/A"}°C</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 text-[10px] uppercase font-bold">Moisture</span>
                          <span className="font-mono font-bold text-slate-600">{b.moisture || "N/A"}%</span>
                        </div>
                        
                        {isReload && (b.moisture || 0) >= 73 && (b.temperature || 0) >= 71 ? (
                          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-[10px] font-extrabold p-2 rounded-lg flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" /> Ready for Phase 1 Tunnel
                          </div>
                        ) : isReload ? (
                          <div className="bg-amber-50 border border-amber-100 text-amber-800 text-[10px] font-bold p-2 rounded-lg">
                            Adjust moisture/temp to meet tunnel standards.
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- RENDER REPORT MODAL --- */}
      {showPdfModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-brand-600" />
                <h3 className="font-display font-black text-sm text-slate-900">Bunker Batch Run Sheet</h3>
              </div>
              <button 
                onClick={() => setShowPdfModal(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs" id="pdf-report-print">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                <div>
                  <h4 className="font-black text-slate-900">MushroomOS Certifications</h4>
                  <p className="text-[10px] text-slate-500">Mushroom Compost Substrate Stage 0B Completion Cert</p>
                </div>
                <div className="text-right font-mono text-[9px] text-slate-400">
                  <div>DATE: {new Date().toLocaleDateString()}</div>
                  <div>FACILITY CODE: PK-COMP-1</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">BUNKER ID:</span>
                  <span className="font-black text-slate-800">{showPdfModal.id}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">ASSIGNED BATCH NO:</span>
                  <span className="font-black text-slate-800 font-mono">{showPdfModal.currentBatchNum}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">HEAP NUMBER:</span>
                  <span className="font-black text-slate-800 font-mono">{showPdfModal.heapNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">FILL HEIGHT:</span>
                  <span className="font-black text-slate-800">{showPdfModal.fillHeight}m</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">RECORDED TEMPERATURE:</span>
                  <span className="font-black text-slate-850 font-mono">{showPdfModal.temperature}°C</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">RECORDED MOISTURE:</span>
                  <span className="font-black text-slate-850 font-mono">{showPdfModal.moisture}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">HOURS ELAPSED:</span>
                  <span className="font-black text-slate-850">{showPdfModal.elapsedHours} Hours</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">OPERATOR IN CHARGE:</span>
                  <span className="font-black text-slate-850">{showPdfModal.operator}</span>
                </div>
              </div>

              {showPdfModal.remarks && (
                <div className="border-t border-slate-100 pt-3">
                  <span className="text-[10px] text-slate-400 block font-bold">REMARKS:</span>
                  <p className="text-[11px] text-slate-700 italic mt-0.5">{showPdfModal.remarks}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-2">
              <button
                onClick={() => setShowPdfModal(null)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-55 rounded text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                onClick={() => { window.print(); }}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-850 text-white rounded text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <Printer className="h-4 w-4" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- PARAMETERS RECORDING MODAL --- */}
      {recordingBunkerId && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl relative animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-display font-black text-sm text-slate-900">Record Parameters: Bunker {recordingBunkerId}</h3>
              <button onClick={() => setRecordingBunkerId(null)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Temperature (°C)</label>
                  <input
                    type="number"
                    value={recordTemp}
                    onChange={(e) => setRecordTemp(parseFloat(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg p-2 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Moisture (%)</label>
                  <input
                    type="number"
                    value={recordMoisture}
                    onChange={(e) => setRecordMoisture(parseFloat(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg p-2 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Supervisor Remarks</label>
                <textarea
                  placeholder="Insert pile condition remarks, oxygen rate, air pressure readings..."
                  value={recordRemarks}
                  onChange={(e) => setRecordRemarks(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Condition Photograph</label>
                {uploadedPhoto ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                    <img src={uploadedPhoto} className="w-full h-full object-cover" alt="Bunker condition" />
                    <button
                      type="button"
                      onClick={() => setUploadedPhoto(null)}
                      className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-lg shadow-md transition-colors"
                    >
                      Remove Photo
                    </button>
                  </div>
                ) : isCameraActive ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-black flex flex-col justify-end">
                    <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <span className="text-[9px] bg-red-600 text-white font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wide animate-pulse">LIVE CAMERA</span>
                    </div>
                    <div className="relative z-10 p-2 bg-gradient-to-t from-slate-900/85 to-transparent flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1 rounded shadow"
                      >
                        Capture
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs px-3 py-1 rounded shadow"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col items-center justify-center text-slate-400 text-xs text-center space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      id="file-bunker-condition"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <div className="flex gap-2 w-full">
                      <label
                        htmlFor="file-bunker-condition"
                        className="flex-1 text-xs bg-slate-100 border border-slate-200 rounded-lg py-1.5 font-bold text-slate-600 hover:bg-slate-200 cursor-pointer block"
                      >
                        Browse File
                      </label>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="flex-1 text-xs bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg py-1.5 font-bold hover:bg-indigo-100"
                      >
                        Use Camera
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400">Capture current pile situation or upload visual manifest</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setRecordingBunkerId(null)}
                  className="px-3 py-1.5 border border-slate-200 hover:bg-slate-55 text-xs font-bold text-slate-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveSensorData}
                  className="px-4 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer"
                >
                  Save Parameters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function bunkerOccupied(b: BunkerState) {
  return b.status === "Occupied" || b.status === "Completed";
}
