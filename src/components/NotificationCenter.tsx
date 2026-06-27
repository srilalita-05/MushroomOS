import React, { useState } from "react";
import { 
  Bell, Mail, MessageSquare, ShieldAlert, PhoneCall, Check, 
  Send, AlertTriangle, RefreshCw, Layers, CheckCircle
} from "lucide-react";

interface FacilityAlert {
  id: string;
  type: "Stage Ready" | "Stage Delayed" | "Inventory Low" | "Sensor Offline" | "Tunnel Complete" | "Vehicle Arrived";
  message: string;
  timestamp: string;
  status: "Unread" | "Dispatched";
  severity: "Info" | "Warning" | "Critical";
}

export default function NotificationCenter() {
  const [alerts, setAlerts] = useState<FacilityAlert[]>([
    { id: "al_1", type: "Stage Ready", message: "Bunker B2 has completed 48 hours. Ready for unload moisture verification.", timestamp: new Date(Date.now() - 5*60*1000).toISOString(), status: "Unread", severity: "Info" },
    { id: "al_2", type: "Sensor Offline", message: "Yard Backup Moisture Gauge S-106 is reporting offline.", timestamp: new Date(Date.now() - 34*60*1000).toISOString(), status: "Unread", severity: "Critical" },
    { id: "al_3", type: "Inventory Low", message: "Lime Storage falls below safety buffer (2450kg left).", timestamp: new Date(Date.now() - 3*60*60*1000).toISOString(), status: "Dispatched", severity: "Warning" },
    { id: "al_4", type: "Tunnel Complete", message: "Tunnel Gamma has completed Phase 2 cooling. Compost Temp: 24°C.", timestamp: new Date(Date.now() - 6*60*60*1000).toISOString(), status: "Dispatched", severity: "Info" },
    { id: "al_5", type: "Vehicle Arrived", message: "10-Wheeler Tipper HR-55-A-4122 checked in at Gate 1 with Raw Bagasse.", timestamp: new Date(Date.now() - 10*60*60*1000).toISOString(), status: "Dispatched", severity: "Info" }
  ]);

  // Global Channel configurations
  const [channels, setChannels] = useState({
    email: true,
    whatsapp: true,
    sms: false,
    push: true
  });

  const handleToggleChannel = (channel: keyof typeof channels) => {
    setChannels(prev => ({
      ...prev,
      [channel]: !prev[channel]
    }));
  };

  const handleDispatchAll = () => {
    setAlerts(prev => prev.map(al => ({ ...al, status: "Dispatched" as const })));
    alert("Alert dispatch request triggered. Message payload synchronized with communication microservices (Email, WhatsApp, Push).");
  };

  const handleAddDemoAlert = () => {
    const types: FacilityAlert["type"][] = ["Stage Ready", "Stage Delayed", "Inventory Low", "Sensor Offline", "Tunnel Complete", "Vehicle Arrived"];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const newAl: FacilityAlert = {
      id: "al_" + Date.now(),
      type: randomType,
      message: `Simulated trigger for event: ${randomType}. Automated routing active.`,
      timestamp: new Date().toISOString(),
      status: "Unread",
      severity: randomType === "Sensor Offline" ? "Critical" : randomType === "Inventory Low" ? "Warning" : "Info"
    };

    setAlerts(prev => [newAl, ...prev]);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Operations &gt; Notification router</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Multi-Channel Notification Gateway</h1>
        <p className="text-xs text-slate-500 mt-0.5">Configure automated alert parameters (Module 18) and toggle messaging delivery routes across Email, WhatsApp, and SMS channels.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts List */}
        <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-1.5">
              <Bell className="h-4.5 w-4.5 text-brand-600" />
              <span>Realtime Facility Broadcasts</span>
            </h3>

            <div className="flex gap-2">
              <button
                onClick={handleAddDemoAlert}
                className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold text-slate-700 rounded-lg shadow-2xs cursor-pointer"
              >
                + Inject Test Event
              </button>
              <button
                onClick={handleDispatchAll}
                className="px-3 py-1 bg-brand-600 hover:bg-brand-700 text-[10px] font-bold text-white rounded-lg shadow-2xs cursor-pointer"
              >
                Dispatch Queue
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {alerts.map(al => {
              const isUnread = al.status === "Unread";
              const isCritical = al.severity === "Critical";
              const isWarning = al.severity === "Warning";

              return (
                <div 
                  key={al.id} 
                  className={`p-4 border rounded-xl flex items-start gap-3 transition-all ${
                    isCritical 
                      ? "bg-red-50/40 border-red-200" 
                      : isWarning 
                        ? "bg-amber-50/40 border-amber-200" 
                        : "bg-slate-50/30 border-slate-200"
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    isCritical 
                      ? "bg-red-100 text-red-600" 
                      : isWarning 
                        ? "bg-amber-100 text-amber-600" 
                        : "bg-brand-50 text-brand-600"
                  }`}>
                    <ShieldAlert className="h-4.5 w-4.5" />
                  </div>

                  <div className="flex-1 text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-850 font-display text-xs">{al.type}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(al.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-normal">{al.message}</p>
                    
                    <div className="pt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                        <span>DELIVERY LOG:</span>
                        {channels.email && <span className="text-emerald-700">Email</span>}
                        {channels.whatsapp && <span className="text-emerald-700">WhatsApp</span>}
                        {channels.push && <span className="text-emerald-700">Push</span>}
                        {channels.sms && <span className="text-emerald-700">SMS</span>}
                      </div>

                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        isUnread ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                      }`}>
                        {al.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Channel Settings */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-5">
          <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3">
            Active Multi-Channel Transmitters
          </h3>

          <div className="space-y-4 text-xs">
            <p className="text-slate-500 leading-normal">
              Toggle automatic dispatch networks. When events trigger (e.g. stage delays or inventory drops), the system routes notifications to active channels instantly.
            </p>

            <div className="space-y-3">
              {[
                { key: "email", name: "SMTP Email Dispatch", icon: Mail, desc: "Sends rich formatted HTML report sheets." },
                { key: "whatsapp", name: "WhatsApp Business API", icon: MessageSquare, desc: "Sends instant mobile templates to shift supervisors." },
                { key: "sms", name: "SMS Twilio Gateway", icon: PhoneCall, desc: "Fallback text messages for network offline regions." },
                { key: "push", name: "Web Push Notifications", icon: Bell, desc: "In-browser sound cues and system-wide task alerts." }
              ].map(ch => {
                const isActive = (channels as any)[ch.key];
                const Icon = ch.icon;

                return (
                  <button
                    key={ch.key}
                    onClick={() => handleToggleChannel(ch.key as any)}
                    className={`w-full text-left p-3 border rounded-xl flex items-center justify-between transition-all ${
                      isActive 
                        ? "border-brand-600 bg-brand-50/10" 
                        : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                    }`}
                  >
                    <div className="flex gap-2.5">
                      <div className={`p-1.5 rounded-lg ${isActive ? "bg-brand-100 text-brand-700" : "bg-slate-200 text-slate-400"}`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 block">{ch.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium block leading-tight mt-0.5">{ch.desc}</span>
                      </div>
                    </div>

                    <div className={`h-5 w-5 rounded-full flex items-center justify-center ${
                      isActive ? "bg-brand-600 text-white" : "border-2 border-slate-300"
                    }`}>
                      {isActive && <Check className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
