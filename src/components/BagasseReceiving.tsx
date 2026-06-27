import React, { useState } from "react";
import { Truck, Scale, Camera, Eye, Trash2, FileText, CheckCircle, RefreshCw, AlertCircle, ArrowLeft, ArrowRight, Download } from "lucide-react";
import { Vehicle, MaterialReceipt, User } from "../types";

interface BagasseReceivingProps {
  vehicles: Vehicle[];
  onAddVehicle: (v: Partial<Vehicle>) => void;
  onAddReceipt: (r: Partial<MaterialReceipt>) => void;
  currentUser: User | null;
}

// Preset mock compost yard images for quick high-quality selection fallback
const IMAGE_PRESETS = {
  truckSheet: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=600",
  sensor: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600",
  height: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=600"
};

export default function BagasseReceiving({ vehicles, onAddVehicle, onAddReceipt, currentUser }: BagasseReceivingProps) {
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState("");

  // Step 1 State: Vehicle Entry
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("10-Wheeler Tipper");
  const [driverName, setDriverName] = useState("");
  const [driverMobile, setDriverMobile] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [materialType, setMaterialType] = useState("Raw Bagasse");
  
  // Step 2 State: Material Verification
  const [quantityReceived, setQuantityReceived] = useState<number>(10.0);
  const [unit, setUnit] = useState("Tons");
  const [weighbridgeWeight, setWeighbridgeWeight] = useState<number>(14.5);
  const [challanNumber, setChallanNumber] = useState("");
  const [remarks, setRemarks] = useState("");

  // Step 3 State: Material Unloading
  const [unloadingStart, setUnloadingStart] = useState("10:00");
  const [unloadingEnd, setUnloadingEnd] = useState("10:45");
  const [loaderUsed, setLoaderUsed] = useState("CAT-924K Loader");
  const [storageLocation, setStorageLocation] = useState("Hangar Bin A1");
  const [photos, setPhotos] = useState<{ truckSheet: string; sensor: string; height: string }>({
    truckSheet: "",
    sensor: "",
    height: ""
  });

  // Step 4 State: Generated Receipt
  const [receiptData, setReceiptData] = useState<MaterialReceipt | null>(null);

  // Camera state & helpers
  const [activeCameraSlot, setActiveCameraSlot] = useState<'truckSheet' | 'sensor' | 'height' | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const startCamera = async (slot: 'truckSheet' | 'sensor' | 'height') => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setActiveCameraSlot(slot);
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

  const capturePhoto = (slot: 'truckSheet' | 'sensor' | 'height') => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setPhotos(prev => ({
          ...prev,
          [slot]: dataUrl
        }));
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

  // Handle local file uploads with conversion to Base64 so it can be previewed/saved cleanly
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, photoKey: 'truckSheet' | 'sensor' | 'height') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos(prev => ({
            ...prev,
            [photoKey]: event.target!.result as string
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyPreset = (photoKey: 'truckSheet' | 'sensor' | 'height') => {
    setPhotos(prev => ({
      ...prev,
      [photoKey]: IMAGE_PRESETS[photoKey]
    }));
  };

  const handleDeletePhoto = (photoKey: 'truckSheet' | 'sensor' | 'height') => {
    setPhotos(prev => ({
      ...prev,
      [photoKey]: ""
    }));
  };

  // Validations
  const validateStep1 = () => {
    if (!vehicleNumber.trim()) return "Vehicle Number is mandatory";
    if (!driverName.trim()) return "Driver Name is mandatory";
    if (!supplierName.trim()) return "Supplier Name is mandatory";
    return "";
  };

  const validateStep2 = () => {
    if (!quantityReceived || quantityReceived <= 0) return "Quantity Received must be greater than 0";
    if (!weighbridgeWeight || weighbridgeWeight <= 0) return "Weighbridge Weight is mandatory and must be greater than 0";
    return "";
  };

  const validateStep3 = () => {
    if (!photos.truckSheet) return "Mandatory Photo Missing: Truck Sheet photo must be uploaded";
    if (!photos.sensor) return "Mandatory Photo Missing: Sensor photo must be uploaded";
    if (!photos.height) return "Mandatory Photo Missing: Height verification photo must be uploaded";
    return "";
  };

  const handleNext = () => {
    setErrorMsg("");
    if (step === 1) {
      const err = validateStep1();
      if (err) {
        setErrorMsg(err);
        return;
      }
      // Trigger vehicle check-in log
      onAddVehicle({
        vehicleNumber,
        vehicleType,
        driverName,
        driverMobile,
        supplierName,
        materialType,
        status: "Unloading"
      });
      setStep(2);
    } else if (step === 2) {
      const err = validateStep2();
      if (err) {
        setErrorMsg(err);
        return;
      }
      setStep(3);
    } else if (step === 3) {
      const err = validateStep3();
      if (err) {
        setErrorMsg(err);
        return;
      }

      // Generate the material receipt on the backend or locally
      const generatedId = `REC-${new Date().toISOString().split("T")[0].replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
      const payload: Partial<MaterialReceipt> = {
        receiptId: generatedId,
        date: new Date().toISOString().split("T")[0],
        time: new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
        vehicleNumber,
        vehicleType,
        driverName,
        driverMobile,
        supplierName,
        materialType,
        quantityReceived: Number(quantityReceived),
        unit,
        weighbridgeWeight: Number(weighbridgeWeight),
        challanNumber,
        remarks,
        unloadingStart,
        unloadingEnd,
        operatorName: currentUser?.name || "Rajesh Kumar",
        loaderUsed,
        storageLocation,
        photos,
        status: "Available for Phase 0A",
        remainingQuantity: Number(quantityReceived)
      };

      onAddReceipt(payload);
      setReceiptData(payload as MaterialReceipt);
      setStep(4);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="bagasse-receiving-module">
      {/* Module Title Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
            <Truck className="h-6 w-6 text-brand-600" />
            Module 1: New Bagasse Receiving
          </h1>
          <p className="text-xs text-slate-500">
            Digitally record and verify incoming trucks, material quality, mandatory gate heights, and issue warehouse receipts.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono bg-slate-50 px-3 py-1.5 rounded border border-slate-200 shrink-0">
          Operator: <span className="font-semibold text-slate-700">{currentUser?.name || "Rajesh Kumar"}</span>
        </div>
      </div>

      {/* Progress Indicators */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs no-print">
        <div className="flex justify-between items-center relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
          {[
            { n: 1, label: "Vehicle Entry" },
            { n: 2, label: "Verification" },
            { n: 3, label: "Unloading" },
            { n: 4, label: "Generate Receipt" }
          ].map((item) => (
            <div key={item.n} className="flex flex-col items-center relative z-10">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold font-mono text-xs border transition-colors ${
                step === item.n ? "bg-brand-600 text-white border-brand-600" :
                step > item.n ? "bg-brand-100 text-brand-800 border-brand-200" :
                "bg-white text-slate-400 border-slate-200"
              }`}>
                {item.n}
              </div>
              <span className={`text-[10px] font-semibold mt-1.5 uppercase tracking-wider ${
                step === item.n ? "text-slate-900" : "text-slate-400"
              }`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Error Alert Panel */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-900 rounded-lg flex items-start gap-3 no-print">
          <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold text-sm">Industrial Compliance Block</p>
            <p className="text-xs text-slate-600 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Wizard Form Panels */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* STEP 1: Vehicle Entry */}
        {step === 1 && (
          <div className="p-6 space-y-6">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              Vehicle Security & Manifest Entry
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Vehicle Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. HR-55-A-4122"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono uppercase focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Vehicle Type</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30"
                >
                  <option>10-Wheeler Tipper</option>
                  <option>6-Wheeler Dumper</option>
                  <option>Tractor Trolley</option>
                  <option>Multi-axle Flatbed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Driver Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Satnam Singh"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:border-brand-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Driver Mobile Number</label>
                <input
                  type="text"
                  placeholder="e.g. +91 98123 45678"
                  value={driverMobile}
                  onChange={(e) => setDriverMobile(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Supplier Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hindustan Agro Co."
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:border-brand-500"
                />
              </div>

              <div className="space-y-1.5" id="material-type-selection-container">
                <label className="text-xs font-semibold text-slate-700">Material Type</label>
                <select
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 font-semibold"
                >
                  <option value="Raw Bagasse">Raw Bagasse</option>
                  <option value="Chicken Manure">Chicken Manure</option>
                  <option value="Paddy Straw">Paddy Straw</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Material Verification */}
        {step === 2 && (
          <div className="p-6 space-y-6">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              Weighbridge & Challan Discrepancy Verification
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Net Quantity Received <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 12.5"
                    value={quantityReceived}
                    onChange={(e) => setQuantityReceived(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 pr-14 font-mono focus:border-brand-500"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    Tons
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Weighbridge Total Weight (Gross)</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 18.2"
                    value={weighbridgeWeight}
                    onChange={(e) => setWeighbridgeWeight(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 pr-14 font-mono focus:border-brand-500"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    Tons
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Supplier Challan Number</label>
                <input
                  type="text"
                  placeholder="e.g. CHN-99812"
                  value={challanNumber}
                  onChange={(e) => setChallanNumber(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">General Quality Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. Dry stalk, excellent aeration profile"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Material Unloading */}
        {step === 3 && (
          <div className="p-6 space-y-6">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              Unloading Operations & Quality Photo Auditing
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Unloading Start Time</label>
                <input
                  type="time"
                  value={unloadingStart}
                  onChange={(e) => setUnloadingStart(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Unloading End Time</label>
                <input
                  type="time"
                  value={unloadingEnd}
                  onChange={(e) => setUnloadingEnd(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Heavy Machinery Loader Used</label>
                <select
                  value={loaderUsed}
                  onChange={(e) => setLoaderUsed(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5"
                >
                  <option>CAT-924K Loader</option>
                  <option>JCB-3DX Backhoe</option>
                  <option>Standard Manual Labor</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Assigned Storage Hangar Location</label>
              <select
                value={storageLocation}
                onChange={(e) => setStorageLocation(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg p-2.5"
              >
                <option>Hangar Bin A1</option>
                <option>Hangar Bin A2</option>
                <option>Hangar Bin A3</option>
                <option>Yard Pile C (Covered)</option>
              </select>
            </div>

            {/* MANDATORY PHOTO UPLOADS */}
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                  Mandatory Compliance Photos (3 / 3 Required)
                </h3>
                <span className="text-[10px] text-brand-600 font-mono bg-brand-50 border border-brand-200 px-2 py-0.5 rounded">
                  Operator Verified
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Photo 1: Truck Sheet */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      <FileText className="h-4 w-4 text-slate-500" />
                      1. Truck Manifest Sheet
                    </span>
                    <p className="text-[10px] text-slate-400">Supplier challan document visual confirmation.</p>
                  </div>

                  {photos.truckSheet ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video group">
                      <img src={photos.truckSheet} className="w-full h-full object-cover" alt="Truck Sheet" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                        <button
                          onClick={() => handleDeletePhoto("truckSheet")}
                          className="p-1.5 bg-red-600 hover:bg-red-700 rounded-md text-white text-xs flex items-center gap-1 shadow-sm"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ) : activeCameraSlot === "truckSheet" ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video flex flex-col justify-end">
                      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <span className="text-[9px] bg-red-600 text-white font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wide animate-pulse">LIVE CAMERA</span>
                      </div>
                      <div className="relative z-10 p-2 bg-gradient-to-t from-slate-900/80 to-transparent flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => capturePhoto("truckSheet")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                        >
                          Capture
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="bg-slate-700 hover:bg-slate-800 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-200 rounded-lg aspect-video flex flex-col items-center justify-center bg-white p-3 text-center">
                      <Camera className="h-6 w-6 text-slate-300 mb-1" />
                      <div className="space-y-1.5 w-full">
                        <input
                          type="file"
                          accept="image/*"
                          id="file-truckSheet"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, "truckSheet")}
                        />
                        <div className="flex gap-2">
                          <label
                            htmlFor="file-truckSheet"
                            className="flex-1 text-[10px] bg-slate-100 border border-slate-200 rounded py-1 font-bold text-slate-600 hover:bg-slate-200 cursor-pointer text-center"
                          >
                            Upload File
                          </label>
                          <button
                            type="button"
                            onClick={() => startCamera("truckSheet")}
                            className="flex-1 text-[10px] bg-brand-50 border border-brand-200 text-brand-700 rounded py-1 font-bold hover:bg-brand-100 text-center"
                          >
                            Use Camera
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyPreset("truckSheet")}
                          className="text-[9px] text-slate-500 hover:underline font-semibold block mx-auto"
                        >
                          Use Yard Preset Cam
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Photo 2: Sensor Photo */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      <Camera className="h-4 w-4 text-slate-500" />
                      2. Moisture Sensor Cam
                    </span>
                    <p className="text-[10px] text-slate-400">Moisture reading verification on arrival.</p>
                  </div>

                  {photos.sensor ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video group">
                      <img src={photos.sensor} className="w-full h-full object-cover" alt="Sensor Meter" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                        <button
                          onClick={() => handleDeletePhoto("sensor")}
                          className="p-1.5 bg-red-600 hover:bg-red-700 rounded-md text-white text-xs flex items-center gap-1 shadow-sm"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ) : activeCameraSlot === "sensor" ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video flex flex-col justify-end">
                      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <span className="text-[9px] bg-red-600 text-white font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wide animate-pulse">LIVE CAMERA</span>
                      </div>
                      <div className="relative z-10 p-2 bg-gradient-to-t from-slate-900/80 to-transparent flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => capturePhoto("sensor")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                        >
                          Capture
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="bg-slate-700 hover:bg-slate-800 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-200 rounded-lg aspect-video flex flex-col items-center justify-center bg-white p-3 text-center">
                      <Camera className="h-6 w-6 text-slate-300 mb-1" />
                      <div className="space-y-1.5 w-full">
                        <input
                          type="file"
                          accept="image/*"
                          id="file-sensor"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, "sensor")}
                        />
                        <div className="flex gap-2">
                          <label
                            htmlFor="file-sensor"
                            className="flex-1 text-[10px] bg-slate-100 border border-slate-200 rounded py-1 font-bold text-slate-600 hover:bg-slate-200 cursor-pointer text-center"
                          >
                            Upload File
                          </label>
                          <button
                            type="button"
                            onClick={() => startCamera("sensor")}
                            className="flex-1 text-[10px] bg-brand-50 border border-brand-200 text-brand-700 rounded py-1 font-bold hover:bg-brand-100 text-center"
                          >
                            Use Camera
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyPreset("sensor")}
                          className="text-[9px] text-slate-500 hover:underline font-semibold block mx-auto"
                        >
                          Use Yard Preset Cam
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Photo 3: Height Photo */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      <Scale className="h-4 w-4 text-slate-500" />
                      3. Unload Height Photo
                    </span>
                    <p className="text-[10px] text-slate-400">Gate sensor vertical height clear check.</p>
                  </div>

                  {photos.height ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video group">
                      <img src={photos.height} className="w-full h-full object-cover" alt="Height Check" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                        <button
                          onClick={() => handleDeletePhoto("height")}
                          className="p-1.5 bg-red-600 hover:bg-red-700 rounded-md text-white text-xs flex items-center gap-1 shadow-sm"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ) : activeCameraSlot === "height" ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video flex flex-col justify-end">
                      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <span className="text-[9px] bg-red-600 text-white font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wide animate-pulse">LIVE CAMERA</span>
                      </div>
                      <div className="relative z-10 p-2 bg-gradient-to-t from-slate-900/80 to-transparent flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => capturePhoto("height")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                        >
                          Capture
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="bg-slate-700 hover:bg-slate-800 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-200 rounded-lg aspect-video flex flex-col items-center justify-center bg-white p-3 text-center">
                      <Camera className="h-6 w-6 text-slate-300 mb-1" />
                      <div className="space-y-1.5 w-full">
                        <input
                          type="file"
                          accept="image/*"
                          id="file-height"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, "height")}
                        />
                        <div className="flex gap-2">
                          <label
                            htmlFor="file-height"
                            className="flex-1 text-[10px] bg-slate-100 border border-slate-200 rounded py-1 font-bold text-slate-600 hover:bg-slate-200 cursor-pointer text-center"
                          >
                            Upload File
                          </label>
                          <button
                            type="button"
                            onClick={() => startCamera("height")}
                            className="flex-1 text-[10px] bg-brand-50 border border-brand-200 text-brand-700 rounded py-1 font-bold hover:bg-brand-100 text-center"
                          >
                            Use Camera
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyPreset("height")}
                          className="text-[9px] text-slate-500 hover:underline font-semibold block mx-auto"
                        >
                          Use Yard Preset Cam
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Generate Material Receipt (Enterprise Certificate View) */}
        {step === 4 && receiptData && (
          <div className="p-8 space-y-6 print-card">
            {/* Stamp and Watermark */}
            <div className="border-4 border-emerald-600 bg-emerald-50/10 p-6 rounded-xl relative space-y-6">
              <div className="absolute right-6 top-6 border-4 border-emerald-600 text-emerald-600 font-mono text-xs font-extrabold uppercase px-3 py-1.5 rounded-md -rotate-12 tracking-widest">
                VERIFIED & RECEIVED
              </div>

              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-xl font-display font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                    <CheckCircle className="h-6 w-6 text-emerald-600" />
                    MUSHROOMOS RECEIPT CERTIFICATE
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">ID: {receiptData.receiptId}</p>
                </div>
                <div className="text-right text-xs font-mono text-slate-500">
                  <p>Date: {receiptData.date}</p>
                  <p>Time: {receiptData.time}</p>
                </div>
              </div>

              {/* Data Grid Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-xs">
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Material Description:</span>
                    <span className="font-bold text-slate-800">{receiptData.materialType}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Verified Quantity:</span>
                    <span className="font-bold text-slate-800 text-sm">{receiptData.quantityReceived} {receiptData.unit}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Weighbridge Gross Weight:</span>
                    <span className="font-bold text-slate-800">{receiptData.weighbridgeWeight} Tons</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Supplier Name:</span>
                    <span className="font-bold text-slate-800">{receiptData.supplierName}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Vehicle Manifest ID:</span>
                    <span className="font-mono font-bold text-slate-800">{receiptData.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Driver Operator:</span>
                    <span className="font-bold text-slate-800">{receiptData.driverName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Hangar Bay Allocation:</span>
                    <span className="font-bold text-brand-700 font-mono">{receiptData.storageLocation}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Warehouse Status:</span>
                    <span className="text-emerald-700 font-extrabold uppercase">{receiptData.status}</span>
                  </div>
                </div>
              </div>

              {/* Photos attachments row */}
              <div className="pt-4">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Attached Quality Photos (Security Audited)</p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-black aspect-video relative">
                    <img src={receiptData.photos.truckSheet} className="w-full h-full object-cover" alt="truck sheet" />
                    <span className="absolute bottom-1 left-1 text-[8px] bg-slate-900/80 text-white px-1.5 py-0.5 rounded font-mono">CHALLAN</span>
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-black aspect-video relative">
                    <img src={receiptData.photos.sensor} className="w-full h-full object-cover" alt="sensor" />
                    <span className="absolute bottom-1 left-1 text-[8px] bg-slate-900/80 text-white px-1.5 py-0.5 rounded font-mono">SENSOR</span>
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-black aspect-video relative">
                    <img src={receiptData.photos.height} className="w-full h-full object-cover" alt="height check" />
                    <span className="absolute bottom-1 left-1 text-[8px] bg-slate-900/80 text-white px-1.5 py-0.5 rounded font-mono">HEIGHT</span>
                  </div>
                </div>
              </div>

              {/* Footer Stamp info */}
              <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row sm:items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>MushroomOS Manufacturing Execution System - v1.4.2</span>
                <span>Security Stamp UTC Timestamp: {new Date().toISOString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Navigation Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-between items-center no-print">
          {step > 1 && step < 4 ? (
            <button
              onClick={() => setStep(prev => prev - 1)}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back Step
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 transition-all shadow-xs"
            >
              {step === 3 ? "Generate Receipt" : "Next Step"} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex gap-3 w-full justify-between">
              <button
                onClick={() => {
                  setStep(1);
                  setVehicleNumber("");
                  setDriverName("");
                  setDriverMobile("");
                  setSupplierName("");
                  setPhotos({ truckSheet: "", sensor: "", height: "" });
                  setReceiptData(null);
                  setErrorMsg("");
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <RefreshCw className="h-4 w-4" /> Log Another Truck
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-950 shadow-xs"
                >
                  <Download className="h-4 w-4" /> Print Receipt PDF
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
