import React, { useRef, useState, useEffect } from "react";
import { Camera, Upload, Trash2, RefreshCw, ImageIcon } from "lucide-react";

interface PhotoCaptureProps {
  /** Current photo value (URL or base64) */
  value: string;
  /** Called when a new photo is set */
  onChange: (dataUrl: string) => void;
  /** Called when photo is deleted */
  onDelete: () => void;
  /** Label shown above the slot */
  label: string;
  /** Preset fallback URL for demo/testing */
  presetUrl?: string;
  /** Unique ID for the file input */
  slotId: string;
  /** Show timestamp overlay on captured photos */
  showTimestamp?: boolean;
}

/**
 * PhotoCapture — Unified photo slot component.
 * Supports: Camera capture / File upload / Preset / Delete / Preview.
 * Extracted from Phase0A.tsx and made reusable across all MES modules.
 */
export default function PhotoCapture({
  value,
  onChange,
  onDelete,
  label,
  presetUrl,
  slotId,
  showTimestamp = true,
}: PhotoCaptureProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [captureTimestamp, setCaptureTimestamp] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 150);
    } catch {
      alert("Camera access failed. Please grant camera permission or use file upload.");
    }
  };

  const stopCamera = () => {
    cameraStream?.getTracks().forEach(t => t.stop());
    setCameraStream(null);
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Timestamp overlay
    if (showTimestamp) {
      const ts = new Date().toLocaleString("en-IN", { hour12: false });
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, canvas.height - 28, canvas.width, 28);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`MushroomOS  ${ts}`, 8, canvas.height - 9);
      setCaptureTimestamp(ts);
    }

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    onChange(dataUrl);
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (ev.target?.result) onChange(ev.target.result as string);
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => { cameraStream?.getTracks().forEach(t => t.stop()); };
  }, [cameraStream]);

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">{label}</span>
        {value && captureTimestamp && (
          <span className="text-[9px] font-mono text-slate-400">{captureTimestamp}</span>
        )}
      </div>

      {/* Preview */}
      {value ? (
        <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
          <img src={value} className="w-full h-full object-cover" alt={label} />
          <div className="absolute top-2 right-2 flex gap-1">
            <button
              type="button"
              onClick={onDelete}
              className="bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-lg shadow transition-colors"
              title="Delete photo"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={startCamera}
              className="bg-slate-700 hover:bg-slate-800 text-white p-1.5 rounded-lg shadow transition-colors"
              title="Retake"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/80 to-transparent px-2 py-1">
            <span className="text-[9px] text-white font-semibold flex items-center gap-1">
              <ImageIcon className="h-2.5 w-2.5" /> Captured
            </span>
          </div>
        </div>
      ) : isCameraActive ? (
        /* Camera Live Feed */
        <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-black">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline
            muted
          />
          <div className="absolute top-2 right-2">
            <span className="text-[8px] bg-red-600 text-white font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wide animate-pulse">
              LIVE
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/90 to-transparent p-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={capturePhoto}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-4 py-1.5 rounded-lg shadow transition-colors"
            >
              📷 Capture
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="bg-slate-600 hover:bg-slate-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg shadow transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        /* Empty state — action buttons */
        <div className="flex flex-col gap-1.5 min-h-[100px] border-2 border-dashed border-slate-200 rounded-lg p-3 bg-white items-center justify-center">
          <ImageIcon className="h-6 w-6 text-slate-300" />
          <input
            type="file"
            accept="image/*"
            id={slotId}
            className="hidden"
            onChange={handleFileUpload}
          />
          <div className="flex gap-1.5 w-full max-w-[160px]">
            <label
              htmlFor={slotId}
              className="flex-1 text-center text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg py-1.5 cursor-pointer transition-colors flex items-center justify-center gap-1"
            >
              <Upload className="h-3 w-3" /> Upload
            </label>
            <button
              type="button"
              onClick={startCamera}
              className="flex-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg py-1.5 transition-colors flex items-center justify-center gap-1"
            >
              <Camera className="h-3 w-3" /> Camera
            </button>
          </div>
          {presetUrl && (
            <button
              type="button"
              onClick={() => onChange(presetUrl)}
              className="text-[9px] text-slate-400 hover:text-slate-600 font-semibold underline"
            >
              Use Preset (Demo)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
