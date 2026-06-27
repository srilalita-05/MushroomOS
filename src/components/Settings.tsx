import React, { useState } from "react";
import { Settings, Database, Server, CheckCircle2, AlertCircle, Copy, Check, Sparkles, RefreshCw, Code } from "lucide-react";

interface SettingsProps {
  supabaseStatus: {
    isConfigured: boolean;
    url: string;
    mode: string;
    stats: {
      users: number;
      vehicles: number;
      receipts: number;
      batches: number;
      auditLogs: number;
    };
    setupSql: string;
  } | null;
  onForceSync: () => Promise<any>;
}

export default function SettingsPanel({ supabaseStatus, onForceSync }: SettingsProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const handleForceSync = async () => {
    setIsSyncing(true);
    setSyncMsg("");
    try {
      const res = await onForceSync();
      if (res.success) {
        setSyncMsg("✓ All local tables synced cleanly to Supabase cloud database!");
      } else {
        setSyncMsg("❌ Sync failed: " + (res.error || "Check server logs"));
      }
    } catch (err: any) {
      setSyncMsg("❌ Sync error: " + err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopySql = () => {
    if (supabaseStatus?.setupSql) {
      navigator.clipboard.writeText(supabaseStatus.setupSql);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="settings-module">
      {/* Title */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
            <Settings className="h-6 w-6 text-brand-600" />
            System Configuration & Database Telemetry
          </h1>
          <p className="text-xs text-slate-500">
            Control center for cloud Supabase credentials, database status, and table creation scripts.
          </p>
        </div>
      </div>

      {/* Supabase Status Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Status Card */}
        <div className="md:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="h-5 w-5 text-brand-600" />
            Supabase Connection Status
          </h2>

          <div className={`p-4 rounded-xl border flex items-start gap-3.5 ${
            supabaseStatus?.isConfigured 
              ? "bg-emerald-50/50 border-emerald-200 text-emerald-950" 
              : "bg-slate-50 border-slate-200 text-slate-900"
          }`}>
            {supabaseStatus?.isConfigured ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-6 w-6 text-slate-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h4 className="font-bold text-sm">
                {supabaseStatus?.isConfigured ? "Connected to Supabase Live Cloud" : "Offline Local Cache Mode Active"}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                {supabaseStatus?.isConfigured 
                  ? `MushroomOS is actively transmitting gate manifests, chemical titrations, and audit logs to Supabase: ${supabaseStatus.url}`
                  : "Database transactions are persistent locally in high-performance local SQLite storage. To wire a real enterprise Supabase DB, provide SUPABASE_URL and SUPABASE_ANON_KEY to your secrets / environment."}
              </p>
            </div>
          </div>

          {/* Stats list of rows */}
          {supabaseStatus?.stats && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Row Audit Telemetry</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 font-mono">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase">Users</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{supabaseStatus.stats.users}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 font-mono">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase">Vehicles</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{supabaseStatus.stats.vehicles}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 font-mono">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase">Receipts</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{supabaseStatus.stats.receipts}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 font-mono">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase">Batches</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{supabaseStatus.stats.batches}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 font-mono">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase">Audit Logs</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{supabaseStatus.stats.auditLogs}</p>
                </div>
              </div>
            </div>
          )}

          {/* Sync control block */}
          {supabaseStatus?.isConfigured && (
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-slate-700">Push Cached Database Rows</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Force a full push of all in-memory manifests and logs.</p>
              </div>
              <button
                onClick={handleForceSync}
                disabled={isSyncing}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-lg shadow-xs"
              >
                {isSyncing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                {isSyncing ? "Syncing..." : "Force Sync Now"}
              </button>
            </div>
          )}

          {syncMsg && (
            <p className="text-xs text-slate-600 font-mono font-bold bg-slate-100 p-2 rounded text-center">
              {syncMsg}
            </p>
          )}
        </div>

        {/* Info card */}
        <div className="bg-indigo-950 text-white rounded-xl border border-indigo-900 p-6 flex flex-col justify-between">
          <div className="space-y-3">
            <Sparkles className="h-7 w-7 text-brand-400" />
            <h3 className="text-sm font-display font-extrabold tracking-wide uppercase">SUPABASE HYBRID CLOUD MODE</h3>
            <p className="text-xs text-indigo-200 leading-relaxed">
              MushroomOS uses an active hybrid replication framework. It writes instantly to the high-performance filesystem JSON file, while simultaneously running background queue pushes to Supabase Cloud, giving your plant zero-downtime offline capabilities.
            </p>
          </div>
          <div className="pt-4 border-t border-indigo-800 text-[10px] text-indigo-300 font-mono">
            Hybrid Engine Active • v2.1.0
          </div>
        </div>
      </div>

      {/* SQL Script Viewer */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <Code className="h-5 w-5 text-slate-500" />
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest">
              Supabase SQL Editor Setup Script
            </h3>
          </div>
          
          <button
            onClick={handleCopySql}
            className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 hover:bg-white rounded text-xs font-semibold text-slate-600 bg-slate-100"
          >
            {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {isCopied ? "Copied!" : "Copy SQL Code"}
          </button>
        </div>

        <div className="p-6">
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            MushroomOS maps its collections into PostgreSQL tables. Paste this SQL script into your Supabase project SQL Editor to instantly provision all tables and columns required.
          </p>

          <pre className="bg-slate-900 text-brand-300 p-4 rounded-lg font-mono text-[11px] overflow-x-auto max-h-60 leading-normal border border-slate-800">
            {supabaseStatus?.setupSql}
          </pre>
        </div>
      </div>
    </div>
  );
}
