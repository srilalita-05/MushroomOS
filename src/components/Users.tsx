import React from "react";
import { Users, UserCheck, ShieldAlert, Sparkles, RefreshCw, Key, ShieldCheck } from "lucide-react";
import { User } from "../types";

interface UsersProps {
  users: User[];
  currentUser: User | null;
  onSwitchUser: (username: string) => void;
}

export default function UsersList({ users, currentUser, onSwitchUser }: UsersProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6" id="users-module">
      {/* Title block */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-6 w-6 text-brand-600" />
            Active Personnel Roles & Directory
          </h1>
          <p className="text-xs text-slate-500">
            Control center for simulated worker permissions, signoffs, and security authentication credentials.
          </p>
        </div>
        
        <div className="text-xs font-mono bg-slate-100 border border-slate-200 px-3 py-1.5 rounded text-slate-700">
          Role Session: <span className="font-extrabold text-brand-700">{currentUser?.role.toUpperCase()}</span>
        </div>
      </div>

      {/* Simulator Switcher Panel */}
      <div className="bg-indigo-950 text-white rounded-xl p-6 border border-indigo-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/10 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-3 relative z-10">
          <span className="text-[10px] bg-brand-600 text-white font-mono font-bold px-2.5 py-1 rounded-md border border-brand-500">
            ROLE-BASED AUTHORIZATION SIMULATOR
          </span>
          <h2 className="text-base font-display font-bold">Fast-Switch Operator & Supervisor Personas</h2>
          <p className="text-xs text-indigo-200 max-w-xl">
            MushroomOS employs strict chemical and dimensional sign-offs. Switch roles below to test how different permissions impact lime dosage approvals and database logs.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
            {users.map((u) => {
              const isActive = currentUser?.username === u.username;
              return (
                <button
                  key={u.id}
                  onClick={() => onSwitchUser(u.username)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    isActive
                      ? "bg-white text-slate-950 border-white shadow-md scale-[1.02]"
                      : "bg-indigo-900/40 border-indigo-800 text-indigo-100 hover:bg-indigo-900/80"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] uppercase font-bold text-slate-400">
                      {u.role}
                    </span>
                    {isActive && <ShieldCheck className="h-4 w-4 text-emerald-600" />}
                  </div>
                  <h4 className="font-bold text-sm mt-1">{u.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">@{u.username}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Roster Directory list */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest">
            Plant Personnel Directory Roster (Traceable Audit Accounts)
          </h3>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {users.map((u) => (
            <div key={u.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold uppercase font-display border border-slate-200">
                  {u.name.substring(0, 2)}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{u.name}</h4>
                  <p className="text-slate-400 text-[11px] font-mono">@{u.username} • {u.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-[10px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    {u.department}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Security: {u.role}</p>
                </div>

                <span className={`h-2.5 w-2.5 rounded-full ${u.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
