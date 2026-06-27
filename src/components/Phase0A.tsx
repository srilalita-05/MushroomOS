import React, { useState, useEffect } from "react";
import { Sprout, Beaker, Droplets, Hourglass, CheckCircle2, ChevronRight, AlertTriangle, ShieldAlert, Sparkles, Camera, Trash2, Download, RefreshCw, Layers } from "lucide-react";
import { Phase0ABatch, MaterialReceipt, User, InventoryStatus } from "../types";

interface Phase0AProps {
  batches: Phase0ABatch[];
  inventory: InventoryStatus;
  receipts: MaterialReceipt[];
  currentUser: User | null;
  onUpdateBatchStep1: (id: string, data: any) => void;
  onUpdateBatchStep2: (id: string, data: any) => void;
  onUpdateBatchStep3: (id: string, data: any) => void;
  onUpdateBatchStep4: (id: string, data: any) => void;
  onStartNewBatch: () => void;
}

// Preset images for Step 1, 3, 4 of Phase 0A
const PRESET_MOCK_IMAGES = {
  phMeter: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300",
  limeAddition: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
  beforeWetting: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300",
  afterWetting: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=300",
  hopperPass: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
  hopperOutput: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300",
  moistureMeter: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=300",
  heapFront: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300",
  heapSide: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=300",
  heapComplete: "https://images.unsplash.com/photo-1581093588401-f3c22d745919?auto=format&fit=crop&q=80&w=300"
};

export default function Phase0A({
  batches,
  inventory,
  receipts,
  currentUser,
  onUpdateBatchStep1,
  onUpdateBatchStep2,
  onUpdateBatchStep3,
  onUpdateBatchStep4,
  onStartNewBatch
}: Phase0AProps) {
  // Current active batch (defaults to the first draft or uncompleted batch)
  const activeBatch = batches.find(b => b.status !== "Completed") || batches[0];
  const [errorMsg, setErrorMsg] = useState("");

  // Countdown simulation timers (in seconds for testing purposes)
  const [restingSeconds, setRestingSeconds] = useState(1.5 * 3600); // GAP 2: 1.5 hours wetting rest
  const [heapRestingSeconds, setHeapRestingSeconds] = useState(8 * 3600); // GAP 1: 8 hours heap rest
  const [isRestingTimerRunning, setIsRestingTimerRunning] = useState(false);
  const [isHeapTimerRunning, setIsHeapTimerRunning] = useState(false);

  // STEP 1 STATE: Old Bagasse Prep
  const [selectedOldBagasseId, setSelectedOldBagasseId] = useState("");
  const [oldBagasseQty, setOldBagasseQty] = useState(10.0);
  const [currentpH, setCurrentpH] = useState(6.0);
  const [targetpH, setTargetpH] = useState(7.2);
  const [actualLime, setActualLime] = useState(120);
  const [supervisorApproved, setSupervisorApproved] = useState(false);
  const [wettingStart, setWettingStart] = useState("08:00");
  const [wettingEnd, setWettingEnd] = useState("09:15");
  const [waterAdded, setWaterAdded] = useState(3000);
  const [step1Photos, setStep1Photos] = useState<any>({
    phMeter: "",
    limeAddition: "",
    beforeWetting: "",
    afterWetting: ""
  });

  // STEP 2 STATE: New Bagasse Selection
  const [selectedReceiptId, setSelectedReceiptId] = useState("");
  const [newBagasseQty, setNewBagasseQty] = useState(5.0);

  // STEP 3 STATE: Mixing & Wetting
  const [mixingLoader, setMixingLoader] = useState("CAT-924K Loader");
  const [mixStart, setMixStart] = useState("10:00");
  const [mixEnd, setMixEnd] = useState("11:00");
  const [flippingCount, setFlippingCount] = useState(2);
  const [hopperWater, setHopperWater] = useState(1500);
  const [hopperStart, setHopperStart] = useState("11:15");
  const [hopperEnd, setHopperEnd] = useState("12:00");
  const [moistureReading, setMoistureReading] = useState(68.5);
  const [step3Photos, setStep3Photos] = useState<any>({
    hopperPass: "",
    hopperOutput: "",
    moistureMeter: ""
  });

  // STEP 4 STATE: Heap Formation
  const [heapNumber, setHeapNumber] = useState("HEAP-G1");
  const [heapHeight, setHeapHeight] = useState(1.4);
  const [heapLocation, setHeapLocation] = useState("Bay 3 Covered Barn");
  const [formationTime, setFormationTime] = useState("13:30");
  const [step4Photos, setStep4Photos] = useState<any>({
    frontView: "",
    sideView: "",
    completeHeap: ""
  });

  // Automatically compute recommended lime
  const pHDiff = Math.max(0, targetpH - currentpH);
  const recommendedLime = Math.round(pHDiff * 120 * oldBagasseQty);

  // Live simulation ticker for resting counts
  useEffect(() => {
    let interval: any;
    if (isRestingTimerRunning && restingSeconds > 0) {
      interval = setInterval(() => {
        setRestingSeconds(prev => prev - 60); // fast ticker, reduces 1 minute per second
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRestingTimerRunning, restingSeconds]);

  useEffect(() => {
    let interval: any;
    if (isHeapTimerRunning && heapRestingSeconds > 0) {
      interval = setInterval(() => {
        setHeapRestingSeconds(prev => prev - 60);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isHeapTimerRunning, heapRestingSeconds]);

  // Set default state values when activeBatch loads
  useEffect(() => {
    if (activeBatch) {
      setErrorMsg("");
      // Reset steps or prefill if batch already has some properties
      if (activeBatch.oldBagasseBatchId) {
        setSelectedOldBagasseId(activeBatch.oldBagasseBatchId);
        setOldBagasseQty(activeBatch.oldBagasseQuantityUsed || 10);
        setCurrentpH(activeBatch.initialpH || 6.0);
        setTargetpH(activeBatch.targetpH || 7.2);
        setActualLime(activeBatch.actualLimeAdded || 120);
        setSupervisorApproved(activeBatch.supervisorApproved || false);
        setStep1Photos(activeBatch.photosStep1 || { phMeter: "", limeAddition: "", beforeWetting: "", afterWetting: "" });
      }
      if (activeBatch.newBagasseReceiptId) {
        setSelectedReceiptId(activeBatch.newBagasseReceiptId);
        setNewBagasseQty(activeBatch.newBagasseQuantityUsed || 5);
      }
    }
  }, [activeBatch]);

  if (!activeBatch) {
    return (
      <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-xs text-center space-y-4">
        <Layers className="h-12 w-12 text-slate-300 mx-auto animate-bounce" />
        <h2 className="text-lg font-bold text-slate-900">No active compost batches</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Phase 0A compost preparation is currently standby. Press the button below to initialize a brand new industrial compost batch under your Operator credentials.
        </p>
        <button
          onClick={onStartNewBatch}
          className="px-5 py-2.5 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 shadow-xs"
        >
          Initialize New Batch
        </button>
      </div>
    );
  }

  // Camera capture state & helpers
  const [activeCameraSlot, setActiveCameraSlot] = useState<{ stepKey: number; photoKey: string } | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const startCamera = async (stepKey: number, photoKey: string) => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setActiveCameraSlot({ stepKey, photoKey });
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
      setActiveCameraSlot(null);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setActiveCameraSlot(null);
  };

  const capturePhoto = (stepKey: number, photoKey: string) => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        if (stepKey === 1) {
          setStep1Photos((prev: any) => ({ ...prev, [photoKey]: dataUrl }));
        } else if (stepKey === 3) {
          setStep3Photos((prev: any) => ({ ...prev, [photoKey]: dataUrl }));
        } else if (stepKey === 4) {
          setStep4Photos((prev: any) => ({ ...prev, [photoKey]: dataUrl }));
        }
      }
    }
    stopCamera();
  };

  React.useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // File Upload base64 mapper
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, stepKey: number, photoKey: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          if (stepKey === 1) {
            setStep1Photos((prev: any) => ({ ...prev, [photoKey]: event.target!.result as string }));
          } else if (stepKey === 3) {
            setStep3Photos((prev: any) => ({ ...prev, [photoKey]: event.target!.result as string }));
          } else if (stepKey === 4) {
            setStep4Photos((prev: any) => ({ ...prev, [photoKey]: event.target!.result as string }));
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const applyPreset = (stepKey: number, photoKey: string) => {
    let lookupKey = photoKey;
    if (photoKey === "frontView") lookupKey = "heapFront";
    if (photoKey === "sideView") lookupKey = "heapSide";
    if (photoKey === "completeHeap") lookupKey = "heapComplete";

    const presetUrl = (PRESET_MOCK_IMAGES as any)[lookupKey];
    if (stepKey === 1) {
      setStep1Photos((prev: any) => ({ ...prev, [photoKey]: presetUrl }));
    } else if (stepKey === 3) {
      setStep3Photos((prev: any) => ({ ...prev, [photoKey]: presetUrl }));
    } else if (stepKey === 4) {
      setStep4Photos((prev: any) => ({ ...prev, [photoKey]: presetUrl }));
    }
  };

  const deletePhoto = (stepKey: number, photoKey: string) => {
    if (stepKey === 1) {
      setStep1Photos((prev: any) => ({ ...prev, [photoKey]: "" }));
    } else if (stepKey === 3) {
      setStep3Photos((prev: any) => ({ ...prev, [photoKey]: "" }));
    } else if (stepKey === 4) {
      setStep4Photos((prev: any) => ({ ...prev, [photoKey]: "" }));
    }
  };

  const renderPhotoSlot = (stepKey: number, photoKey: string, label: string, currentPhotoValue: string) => {
    const isCamActive = activeCameraSlot && activeCameraSlot.stepKey === stepKey && activeCameraSlot.photoKey === photoKey;

    return (
      <div className="p-3 bg-white/40 dark:bg-slate-950/20 border border-white/50 dark:border-slate-800/30 rounded-[16px] space-y-2 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]" id={`photo-slot-${stepKey}-${photoKey}`}>
        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-350 block">{label}</span>
        {currentPhotoValue ? (
          <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200/60 dark:border-slate-800/40 bg-slate-100 dark:bg-slate-900 shadow-sm">
            <img src={currentPhotoValue} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => deletePhoto(stepKey, photoKey)}
              className="absolute top-1.5 right-1.5 bg-red-600 text-white p-1.5 rounded-lg hover:bg-red-750 shadow-md cursor-pointer transition-colors"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ) : isCamActive ? (
          <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200/60 dark:border-slate-800/40 bg-black flex flex-col justify-end">
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
            <div className="absolute top-2 right-2 flex gap-1">
              <span className="text-[8px] bg-red-650 text-white font-bold font-mono px-1.5 py-0.5 rounded-md uppercase tracking-wide animate-pulse">LIVE</span>
            </div>
            <div className="relative z-10 p-2 bg-gradient-to-t from-slate-900/90 to-transparent flex justify-center gap-1.5">
              <button
                type="button"
                onClick={() => capturePhoto(stepKey, photoKey)}
                className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-[9px] px-2.5 py-1 rounded-md shadow-sm cursor-pointer"
              >
                Capture
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="bg-slate-700 hover:bg-slate-800 text-white font-bold text-[9px] px-2.5 py-1 rounded-md shadow-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center border border-dashed border-slate-250 dark:border-slate-800 rounded-xl p-2.5 text-center bg-white/50 dark:bg-slate-900/30 space-y-2 min-h-[100px]">
            <input
              type="file"
              accept="image/*"
              id={`file-${stepKey}-${photoKey}`}
              className="hidden"
              onChange={(e) => handlePhotoUpload(e, stepKey, photoKey)}
            />
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor={`file-${stepKey}-${photoKey}`}
                className="w-full text-[9px] bg-white/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 font-bold text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 cursor-pointer block text-center shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]"
              >
                Upload File
              </label>
              <button
                type="button"
                onClick={() => startCamera(stepKey, photoKey)}
                className="w-full text-[9px] bg-brand-50/50 dark:bg-emerald-950/20 border border-brand-200/50 dark:border-emerald-900/20 text-brand-700 dark:text-brand-400 rounded-lg py-1.5 font-bold hover:bg-brand-50 cursor-pointer text-center"
              >
                Use Camera
              </button>
            </div>
            <button
              type="button"
              onClick={() => applyPreset(stepKey, photoKey)}
              className="text-[8.5px] text-slate-400 dark:text-slate-500 hover:underline hover:text-slate-650 block text-center font-bold"
            >
              Preset Option
            </button>
          </div>
        )}
      </div>
    );
  };

  const formatHours = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} Remaining`;
  };

  // Step 1 Submission
  const handleStep1Submit = () => {
    setErrorMsg("");
    if (!selectedOldBagasseId) {
      setErrorMsg("Please select an available Old Bagasse pile from inventory.");
      return;
    }
    const invItem = inventory.oldBagasse.find(item => item.id === selectedOldBagasseId || item.name === selectedOldBagasseId);
    if (!invItem) {
      setErrorMsg("Selected Old Bagasse pile not found.");
      return;
    }
    if (oldBagasseQty > invItem.qty) {
      setErrorMsg(`Insufficient inventory. Max available is ${invItem.qty} Tons.`);
      return;
    }
    // Business Rule: Actual Lime cannot exceed recommended quantity without Supervisor approval
    if (actualLime > recommendedLime && !supervisorApproved && currentUser?.role !== "Supervisor" && currentUser?.role !== "Admin") {
      setErrorMsg("Actual lime added exceeds recommended quantity. Supervisor or Admin authorization required to override.");
      return;
    }

    if (!step1Photos.phMeter || !step1Photos.limeAddition || !step1Photos.beforeWetting || !step1Photos.afterWetting) {
      setErrorMsg("All four mandatory photos for Step 1 must be uploaded.");
      return;
    }

    // Call submit handler
    onUpdateBatchStep1(activeBatch.id, {
      oldBagasseBatchId: selectedOldBagasseId,
      oldBagasseQuantityUsed: Number(oldBagasseQty),
      initialpH: Number(currentpH),
      targetpH: Number(targetpH),
      recommendedLime: Number(recommendedLime),
      actualLimeAdded: Number(actualLime),
      supervisorApproved: supervisorApproved || (actualLime > recommendedLime),
      wettingStart,
      wettingEnd,
      waterAddedLitres: Number(waterAdded),
      photosStep1: step1Photos
    });

    setIsRestingTimerRunning(true);
  };

  // Step 2 Submission
  const handleStep2Submit = () => {
    setErrorMsg("");
    if (!selectedReceiptId) {
      setErrorMsg("Please select an available material receipt generated from Module 1.");
      return;
    }
    const receipt = receipts.find(r => r.receiptId === selectedReceiptId || r.id === selectedReceiptId);
    if (!receipt) {
      setErrorMsg("Selected material receipt not found.");
      return;
    }
    if (newBagasseQty > receipt.remainingQuantity) {
      setErrorMsg(`Cannot exceed available quantity on receipt. Available: ${receipt.remainingQuantity} Tons.`);
      return;
    }

    onUpdateBatchStep2(activeBatch.id, {
      newBagasseReceiptId: selectedReceiptId,
      newBagasseQuantityUsed: Number(newBagasseQty)
    });
  };

  // Step 3 Submission
  const handleStep3Submit = () => {
    setErrorMsg("");
    // Business Rule: Moisture Reading must be strictly 68% - 69%
    if (moistureReading < 68 || moistureReading > 69) {
      setErrorMsg("CRITICAL COMPLIANCE BLOCK: Moisture Reading must be strictly between 68% and 69% to proceed to Heap Formation. Additional re-wetting and flipping operations required!");
      return;
    }

    if (!step3Photos.hopperPass || !step3Photos.hopperOutput || !step3Photos.moistureMeter) {
      setErrorMsg("All three mandatory photos for Step 3 must be uploaded.");
      return;
    }

    onUpdateBatchStep3(activeBatch.id, {
      mixingLoaderUsed: mixingLoader,
      mixingOperator: currentUser?.name || "Rajesh Kumar",
      mixingStart: mixStart,
      mixingEnd: mixEnd,
      flippingCount: Number(flippingCount),
      hopperWaterAddedLitres: Number(hopperWater),
      hopperStart,
      hopperEnd,
      moistureReading: Number(moistureReading),
      moisturePassed: true,
      photosStep3: step3Photos
    });
  };

  // Step 4 Submission
  const handleStep4Submit = () => {
    setErrorMsg("");
    if (heapHeight > 1.5) {
      setErrorMsg("CRITICAL COMPLIANCE BLOCK: Heap height cannot exceed 1.5 meters for proper oxygenation and fermentation.");
      return;
    }

    if (!step4Photos.frontView || !step4Photos.sideView || !step4Photos.completeHeap) {
      setErrorMsg("All three mandatory photos for Heap Formation must be uploaded.");
      return;
    }

    onUpdateBatchStep4(activeBatch.id, {
      heapNumber,
      heapHeight: Number(heapHeight),
      heapLocation,
      formationTime,
      photosStep4: step4Photos
    });

    setIsHeapTimerRunning(true);
  };

  return (
    <div className="space-y-6" id="phase-0a-module">
      {/* active batch info banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-800 text-white rounded-[24px] p-6 shadow-md border border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <span className="font-mono text-[9px] text-brand-450 font-extrabold bg-brand-900/40 px-2.5 py-1 rounded-md border border-brand-800/30 uppercase tracking-widest">
            ACTIVE PRODUCTION COMPOST BATCH
          </span>
          <h2 className="text-xl font-display font-black mt-2 tracking-tight">{activeBatch.batchNumber}</h2>
          <p className="text-xs text-slate-400 mt-1">Created on: {new Date(activeBatch.createdAt).toLocaleDateString()}</p>
        </div>

        <div className="flex gap-2">
          <span className="text-[10px] px-3.5 py-2 rounded-xl font-bold bg-slate-800/40 border border-slate-700/30 text-slate-350 tracking-wide uppercase">
            Work Step: <span className="text-brand-500 font-extrabold">{activeBatch.status}</span>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50/50 dark:bg-red-950/20 border border-red-200/40 dark:border-red-800/20 text-red-900 dark:text-red-300 rounded-[20px] flex items-start gap-3 no-print shadow-2xs">
          <ShieldAlert className="h-5 w-5 mt-0.5 shrink-0 text-red-650" />
          <div>
            <p className="font-bold text-sm">Composting Rule Compliance Alert</p>
            <p className="text-xs text-slate-650 dark:text-slate-400 mt-1 leading-relaxed">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* WORKFLOW SWITCHBOARD CARDS */}
      {/* STEP 1 PANEL */}
      {activeBatch.status === "Draft" && (
        <div className="clay-card p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800/30 pb-3.5">
            <h3 className="font-display font-black text-slate-850 dark:text-slate-200 flex items-center gap-2">
              <Beaker className="h-5 w-5 text-indigo-500" />
              Step 1: Old Bagasse Preparation & Lime Neutralizer
            </h3>
            <span className="text-xs font-bold text-slate-400">Step 1 of 4</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Old Bagasse Pile</label>
                <select
                  value={selectedOldBagasseId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedOldBagasseId(val);
                    const pile = inventory.oldBagasse.find(item => item.id === val);
                    if (pile) {
                      setCurrentpH(pile.pH);
                    }
                  }}
                  className="w-full text-sm p-3 clay-input focus:outline-none bg-white/50 cursor-pointer"
                >
                  <option value="">-- Choose Pile from Inventory --</option>
                  {inventory.oldBagasse.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} - Location: {item.location} ({item.qty} Tons available, pH: {item.pH})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Weight of Old Bagasse Used (Tons)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={oldBagasseQty}
                    onChange={(e) => setOldBagasseQty(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Initial pH Meter Reading</label>
                  <input
                    type="number"
                    step="0.1"
                    value={currentpH}
                    onChange={(e) => setCurrentpH(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* LIME CALCULATOR */}
              <div className="bg-white/40 dark:bg-slate-950/20 rounded-[20px] p-4.5 border border-slate-200/50 dark:border-slate-800/20 space-y-3 shadow-2xs">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-widest">Lime Neutralization Calculator</span>
                  <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 font-mono font-bold px-2 py-0.5 rounded border border-indigo-200/40">
                    Auto titrate
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white dark:bg-slate-900/60 p-2 rounded-xl border border-slate-200/30 shadow-2xs">
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Current pH</p>
                    <p className="text-sm font-bold text-slate-850 dark:text-slate-200 font-mono mt-0.5">{currentpH}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-900/60 p-2 rounded-xl border border-slate-200/30 shadow-2xs">
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Target pH</p>
                    <p className="text-sm font-bold text-slate-850 dark:text-slate-200 font-mono mt-0.5">{targetpH}</p>
                  </div>
                  <div className="bg-brand-50 dark:bg-emerald-950/30 p-2.5 rounded-xl border border-brand-200/40 dark:border-emerald-800/20 shadow-2xs">
                    <p className="text-[9px] text-brand-600 dark:text-brand-400 font-bold uppercase">Required Lime</p>
                    <p className="text-sm font-extrabold text-brand-800 dark:text-brand-300 font-mono mt-0.5">{recommendedLime} kg</p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex justify-between">
                    <span>Actual Lime Added (kg)</span>
                    {actualLime > recommendedLime && (
                      <span className="text-red-650 text-[10px] font-bold flex items-center gap-0.5">
                        <AlertTriangle className="h-3.5 w-3.5" /> Over recommended!
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    value={actualLime}
                    onChange={(e) => setActualLime(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>

                {/* Supervisor Bypass Check */}
                {actualLime > recommendedLime && (
                  <div className="p-3 bg-red-50/50 dark:bg-red-950/20 border border-red-200/40 dark:border-red-800/20 rounded-xl space-y-2">
                    <div className="flex items-start gap-2 text-xs text-red-900 dark:text-red-350">
                      <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-red-600 mt-0.5" />
                      <div>
                        <p className="font-bold">Supervisor Authorization Required</p>
                        <p className="text-slate-500 dark:text-slate-400 text-[10px] leading-relaxed mt-0.5">Actual added lime exceeds the titrate formula limits. Proceed only if verified.</p>
                      </div>
                    </div>
                    {currentUser?.role === "Supervisor" || currentUser?.role === "Admin" ? (
                      <button
                        type="button"
                        onClick={() => setSupervisorApproved(true)}
                        className={`w-full text-xs py-2 rounded-xl font-bold transition-all cursor-pointer ${
                          supervisorApproved ? "bg-emerald-600 text-white" : "bg-red-600 hover:bg-red-750 text-white"
                        }`}
                      >
                        {supervisorApproved ? "✓ Authorized by Supervisor" : "Authorise Override as Supervisor"}
                      </button>
                    ) : (
                      <p className="text-[9.5px] text-red-600 font-mono text-center font-bold">
                        🔒 CURRENT ROLE ({currentUser?.role}) CANNOT APPROVE. PLEASE SWITCH TO SUPERVISOR IN NAVBAR ROLE SELECTOR.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Wetting info & Photos */}
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Water (Litres)</label>
                  <input
                    type="number"
                    value={waterAdded}
                    onChange={(e) => setWaterAdded(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Wet Start</label>
                  <input
                    type="time"
                    value={wettingStart}
                    onChange={(e) => setWettingStart(e.target.value)}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Wet End</label>
                  <input
                    type="time"
                    value={wettingEnd}
                    onChange={(e) => setWettingEnd(e.target.value)}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Photo Upload Grid */}
              <div className="space-y-3">
                <p className="text-[10px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-widest">Required Compliance Photos (4 / 4)</p>
                <div className="grid grid-cols-2 gap-3">
                  {renderPhotoSlot(1, "phMeter", "pH Meter Reading", step1Photos.phMeter)}
                  {renderPhotoSlot(1, "limeAddition", "Lime Addition Photo", step1Photos.limeAddition)}
                  {renderPhotoSlot(1, "beforeWetting", "Before Wetting", step1Photos.beforeWetting)}
                  {renderPhotoSlot(1, "afterWetting", "After Wetting", step1Photos.afterWetting)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-150 dark:border-slate-800/30">
            <button
              onClick={handleStep1Submit}
              className="px-6 py-3 text-xs font-extrabold flex items-center gap-1.5 clay-btn-primary cursor-pointer"
            >
              Verify Step 1 Old Bagasse <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* TIMEOUT RESTING WAITING BANNER */}
      {activeBatch.status === "New Bagasse Selection" && isRestingTimerRunning && (
        <div className="clay-card bg-indigo-50/10 dark:bg-indigo-950/10 border-indigo-200/40 p-6 text-center space-y-4 shadow-md backdrop-blur-md">
          <Hourglass className="h-10 w-10 text-indigo-550 mx-auto animate-spin" />
          <div className="space-y-1">
            <h4 className="text-sm font-display font-black text-slate-850 dark:text-slate-200">1.5-Hour Wetting Rest Countdown Active (GAP 2)</h4>
            <p className="text-xs text-slate-500 leading-relaxed max-w-lg mx-auto">The raw old bagasse must undergo wetting rest and pH stabilization for exactly 1.5 hours before new bagasse selection.</p>
          </div>
          <div className="text-lg font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-white/70 dark:bg-slate-950/60 inline-block px-5 py-2.5 rounded-xl border border-indigo-200/50">
            {formatHours(restingSeconds)}
          </div>
          <div className="pt-2">
            <button
              onClick={() => {
                setIsRestingTimerRunning(false);
                setRestingSeconds(0);
              }}
              className="text-xs font-bold px-5 py-2.5 rounded-full bg-indigo-650 hover:bg-indigo-700 text-white shadow-sm transition-all duration-200 cursor-pointer"
            >
              Skip Countdown (Fast Forward 1.5h)
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 PANEL */}
      {activeBatch.status === "New Bagasse Selection" && !isRestingTimerRunning && (
        <div className="clay-card p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800/30 pb-3.5">
            <h3 className="font-display font-black text-slate-855 dark:text-slate-200 flex items-center gap-2">
              <Droplets className="h-5 w-5 text-brand-600" />
              Step 2: New Bagasse Integration & Balance
            </h3>
            <span className="text-xs font-bold text-slate-400">Step 2 of 4</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Available New Bagasse Material Receipt</label>
              <select
                value={selectedReceiptId}
                onChange={(e) => {
                  setSelectedReceiptId(e.target.value);
                  const receipt = receipts.find(r => r.receiptId === e.target.value || r.id === e.target.value);
                  if (receipt) {
                    setNewBagasseQty(receipt.remainingQuantity);
                  }
                }}
                className="w-full text-sm p-3 clay-input focus:outline-none bg-white/50 cursor-pointer"
              >
                <option value="">-- Choose New Bagasse Receipt --</option>
                {receipts.filter(r => r.status !== "Fully Consumed").map(r => (
                  <option key={r.id} value={r.receiptId}>
                    {r.receiptId} - Supplier: {r.supplierName} ({r.remainingQuantity} Tons remaining)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Quantity of New Bagasse Used (Tons)</label>
              <input
                type="number"
                step="0.1"
                value={newBagasseQty}
                onChange={(e) => setNewBagasseQty(Number(e.target.value))}
                className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-150 dark:border-slate-800/30">
            <button
              onClick={() => {
                // Simulate back step if needed by updating on server or keeping simple state
              }}
              className="text-xs text-slate-405 dark:text-slate-500 font-semibold hover:underline cursor-pointer"
            >
              Restart Step 1
            </button>
            <button
              onClick={handleStep2Submit}
              className="px-6 py-3 text-xs font-extrabold flex items-center gap-1.5 clay-btn-primary cursor-pointer"
            >
              Verify Step 2 New Bagasse <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 PANEL */}
      {activeBatch.status === "Mixing & Wetting" && (
        <div className="clay-card p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800/30 pb-3.5">
            <h3 className="font-display font-black text-slate-855 dark:text-slate-200 flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-blue-600 animate-spin" style={{ animationDuration: '6s' }} />
              Step 3: Loader Mixing, Flipping, Hopper Pass & Moisture Verification
            </h3>
            <span className="text-xs font-bold text-slate-400">Step 3 of 4</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Operator loader vehicle</label>
                  <select
                    value={mixingLoader}
                    onChange={(e) => setMixingLoader(e.target.value)}
                    className="w-full text-sm p-3 clay-input focus:outline-none bg-white/50 cursor-pointer"
                  >
                    <option>CAT-924K Loader</option>
                    <option>JCB-3DX Backhoe</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Flipping Operations</label>
                  <input
                    type="number"
                    value={flippingCount}
                    onChange={(e) => setFlippingCount(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Mix Start Time</label>
                  <input
                    type="time"
                    value={mixStart}
                    onChange={(e) => setMixStart(e.target.value)}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Mix End Time</label>
                  <input
                    type="time"
                    value={mixEnd}
                    onChange={(e) => setMixEnd(e.target.value)}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Hopper details */}
              <div className="border-t border-slate-150 dark:border-slate-800/30 pt-4 space-y-3">
                <p className="text-[10px] font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-widest">Hopper Pass Wetting</p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">Water (L)</label>
                    <input
                      type="number"
                      value={hopperWater}
                      onChange={(e) => setHopperWater(Number(e.target.value))}
                      className="w-full text-xs p-2.5 clay-input focus:outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">Start</label>
                    <input
                      type="time"
                      value={hopperStart}
                      onChange={(e) => setHopperStart(e.target.value)}
                      className="w-full text-xs p-2.5 clay-input focus:outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">End</label>
                    <input
                      type="time"
                      value={hopperEnd}
                      onChange={(e) => setHopperEnd(e.target.value)}
                      className="w-full text-xs p-2.5 clay-input focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* MOISTURE COMPLIANCE CHECK */}
              <div className="bg-white/40 dark:bg-slate-950/20 rounded-[20px] p-4.5 border border-slate-200/50 dark:border-slate-800/20 space-y-3 shadow-2xs">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-extrabold text-slate-800 dark:text-slate-300 uppercase tracking-widest">Moisture Quality Verification</span>
                  <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 font-bold px-2 py-0.5 rounded border border-emerald-200/40">
                    Range: 68-69%
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Digital Moisture Meter Reading (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={moistureReading}
                    onChange={(e) => setMoistureReading(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>

                {moistureReading >= 68 && moistureReading <= 69 ? (
                  <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/40 dark:border-emerald-800/20 text-emerald-900 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold">Optimal Moisture Content Verified</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Parameters within optimal bounds. Eligible for Heap Formation.</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-red-50/50 dark:bg-red-950/20 border border-red-200/40 dark:border-red-800/20 text-red-900 dark:text-red-300 rounded-xl text-xs flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-650 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">❌ RE-WETTING REQUIRED</p>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">Current moisture reading is outside the permitted 68-69% zone. Adjust water spraying and flip batch again before next reading.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3 Photos */}
            <div className="space-y-3">
              <p className="text-[10px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-widest">Mandatory Unloading Photos</p>
              <div className="grid grid-cols-1 gap-3">
                {renderPhotoSlot(3, "hopperPass", "Hopper Pass Action", step3Photos.hopperPass)}
                {renderPhotoSlot(3, "hopperOutput", "Hopper Output Flow", step3Photos.hopperOutput)}
                {renderPhotoSlot(3, "moistureMeter", "Moisture Meter Reading Screen", step3Photos.moistureMeter)}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-150 dark:border-slate-800/30">
            <button
              onClick={handleStep3Submit}
              disabled={moistureReading < 68 || moistureReading > 69}
              className={`px-6 py-3 text-xs font-extrabold flex items-center gap-1.5 transition-all duration-200 ${
                moistureReading >= 68 && moistureReading <= 69
                  ? "clay-btn-primary cursor-pointer"
                  : "bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed rounded-full border border-transparent"
              }`}
            >
              Verify Step 3 Mixing & Wetting <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 PANEL */}
      {activeBatch.status === "Heap Formation" && (
        <div className="clay-card p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800/30 pb-3.5">
            <h3 className="font-display font-black text-slate-855 dark:text-slate-205 flex items-center gap-2">
              <Layers className="h-5 w-5 text-emerald-600" />
              Step 4: Heap Formation & Dimension Auditing
            </h3>
            <span className="text-xs font-bold text-slate-400">Step 4 of 4</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Heap Number/ID</label>
                  <input
                    type="text"
                    value={heapNumber}
                    onChange={(e) => setHeapNumber(e.target.value.toUpperCase())}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono uppercase"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex justify-between">
                    <span>Heap Height (meters)</span>
                    {heapHeight > 1.5 && <span className="text-red-655 text-[9px] font-bold">Max height exceeded!</span>}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={heapHeight}
                    onChange={(e) => setHeapHeight(Number(e.target.value))}
                    className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Heap Allocation Location Bay</label>
                <select
                  value={heapLocation}
                  onChange={(e) => setHeapLocation(e.target.value)}
                  className="w-full text-sm p-3 clay-input focus:outline-none bg-white/50 cursor-pointer"
                >
                  <option>Bay 3 Covered Barn</option>
                  <option>Bay 4 Compost Deck</option>
                  <option>Bay 5 Aerated Pile Deck</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Heap Formation Timestamp</label>
                <input
                  type="time"
                  value={formationTime}
                  onChange={(e) => setFormationTime(e.target.value)}
                  className="w-full text-sm p-3 clay-input focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Step 4 Photos */}
            <div className="space-y-3">
              <p className="text-[10px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-widest font-mono">Mandatory Heap Validation Photos (3 / 3)</p>
              <div className="grid grid-cols-1 gap-3">
                {renderPhotoSlot(4, "frontView", "Front View Dimension Verification", step4Photos.frontView)}
                {renderPhotoSlot(4, "sideView", "Side View Alignment Check", step4Photos.sideView)}
                {renderPhotoSlot(4, "completeHeap", "Complete Heap Pile Overview", step4Photos.completeHeap)}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-150 dark:border-slate-800/30">
            <button
              onClick={handleStep4Submit}
              disabled={heapHeight > 1.5}
              className={`px-6 py-3 text-xs font-extrabold flex items-center gap-1.5 transition-all duration-200 ${
                heapHeight <= 1.5 ? "clay-btn-primary cursor-pointer" : "bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed rounded-full border border-transparent"
              }`}
            >
              Form Heap & Complete Phase 0A <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* FINAL COUNTY COUNTDOWN TIMER & GENERATED BATCH REPORT */}
      {activeBatch.status === "Completed" && (
        <div className="space-y-6">
          <div className="clay-card bg-emerald-50/10 dark:bg-emerald-950/10 border-emerald-200/40 p-6 text-center space-y-3 shadow-md backdrop-blur-md">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <h3 className="text-base font-display font-black text-slate-900 dark:text-white">Phase 0A Batch Process Successfully Concluded!</h3>
            <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
              The compost materials have been prepared, water balanced, pH neutralised, flipped, and structured into heap {activeBatch.heapNumber}.
            </p>
            
            {/* Live heap resting countdown timer */}
            <div className="pt-4 border-t border-slate-200/40 max-w-sm mx-auto space-y-2.5">
              <p className="text-[9px] text-slate-405 dark:text-slate-500 font-bold uppercase tracking-widest flex justify-center items-center gap-1">
                <Hourglass className="h-3.5 w-3.5 animate-spin text-slate-400" />
                Live Pile resting countdown (8 hours target)
              </p>
              <div className="text-lg font-mono font-extrabold text-slate-800 dark:text-slate-200 bg-white/70 dark:bg-slate-950/60 inline-block px-5 py-2.5 rounded-xl border border-slate-200/50">
                {formatHours(heapRestingSeconds)}
              </div>
              <div>
                <button
                  onClick={() => setHeapRestingSeconds(0)}
                  className="text-[9px] bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200/40 hover:bg-indigo-100/50 text-indigo-700 dark:text-indigo-400 font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-all shadow-sm"
                >
                  Skip Waiting (Simulate resting conclusion)
                </button>
              </div>
            </div>
          </div>

          {/* BATCH MANUFACTURING REPORT CARD (PRINTABLE) */}
          <div className="clay-card p-8 print-card space-y-6">
            <div className="flex justify-between items-start border-b-2 border-slate-900 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-2xl font-display font-black text-slate-900 dark:text-white">PHASE 0A COMPOST PREPARATION REPORT</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">BATCH CERTIFICATION FILE: {activeBatch.batchNumber}</p>
              </div>
              <div className="text-right font-mono text-xs text-slate-500 dark:text-slate-450">
                <p>Status: <span className="font-bold text-emerald-700 dark:text-emerald-500 uppercase">Ready for Phase 1</span></p>
                <p>Completion: {new Date(activeBatch.updatedAt).toISOString().substring(0, 10)}</p>
              </div>
            </div>

            {/* Industrial Metrics Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/40 dark:bg-slate-950/30 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/30 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
              <div className="text-center p-2 border-r border-slate-200/40 dark:border-slate-800/30 last:border-0">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Old Bagasse Used</p>
                <p className="text-lg font-bold text-slate-850 dark:text-slate-200 font-mono">{activeBatch.oldBagasseQuantityUsed || 12} Tons</p>
              </div>
              <div className="text-center p-2 border-r border-slate-200/40 dark:border-slate-800/30 last:border-0">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">New Bagasse Used</p>
                <p className="text-lg font-bold text-slate-850 dark:text-slate-200 font-mono">{activeBatch.newBagasseQuantityUsed || 6.5} Tons</p>
              </div>
              <div className="text-center p-2 border-r border-slate-200/40 dark:border-slate-800/30 last:border-0">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Average Moisture</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-500 font-mono">{activeBatch.moistureReading || 68.5}%</p>
              </div>
              <div className="text-center p-2">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Lime Added</p>
                <p className="text-lg font-bold text-slate-850 dark:text-slate-200 font-mono">{activeBatch.actualLimeAdded || 160} kg</p>
              </div>
            </div>

            {/* Formula verification block */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1">
                Material Chemistry & Buffer Log
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-900">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Initial Pile pH Reading:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{activeBatch.initialpH || 6.2}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-semibold">Recommended Buffer Quantity:</span>
                    <span className="font-mono font-bold text-slate-800">{activeBatch.recommendedLime || 160} kg</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-semibold">Water Spraying Phase 1:</span>
                    <span className="font-mono font-bold text-slate-800">{activeBatch.waterAddedLitres || 2800} Litres</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-semibold">Actual Lime Added:</span>
                    <span className="font-mono font-bold text-slate-800">{activeBatch.actualLimeAdded || 160} kg</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-semibold">Flipping Operations:</span>
                    <span className="font-mono font-bold text-slate-800">{activeBatch.flippingCount || 2} flips</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-semibold">Heap Dimensions:</span>
                    <span className="font-mono font-bold text-brand-700">{activeBatch.heapNumber} (Height: {activeBatch.heapHeight || 1.4}m)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200">
              <div className="text-center">
                <p className="text-xs text-slate-800 font-semibold">{activeBatch.operatorName || "Rajesh Kumar"}</p>
                <div className="h-0.5 bg-slate-300 my-1 max-w-[150px] mx-auto" />
                <p className="text-[10px] text-slate-400 font-mono">Assigned Operator Stamp</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-800 font-semibold">Anand Verma</p>
                <div className="h-0.5 bg-slate-300 my-1 max-w-[150px] mx-auto" />
                <p className="text-[10px] text-slate-400 font-mono">QC Supervisor Signoff</p>
              </div>
            </div>

            {/* Print action footer */}
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center no-print">
              <button
                onClick={onStartNewBatch}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-600 flex items-center gap-1"
              >
                <RefreshCw className="h-4 w-4" /> Start Next Batch
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-slate-900 text-white hover:bg-slate-950 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
              >
                <Download className="h-4 w-4" /> Download Report PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
