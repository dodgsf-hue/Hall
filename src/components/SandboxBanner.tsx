import React from 'react';
import { ShieldCheck, Info, Power } from 'lucide-react';
import { useSandbox } from '../context/SandboxContext';
import { cn } from '../lib/utils';

export default function SandboxBanner() {
  const { isSandboxActive, toggleSandbox } = useSandbox();

  return (
    <div className={cn(
      "backdrop-blur-md border-b px-6 py-2 flex items-center justify-between transition-colors duration-500",
      isSandboxActive 
        ? "bg-amber-900/40 border-amber-900/50" 
        : "bg-zinc-900/80 border-zinc-800"
    )}>
      <div className="flex items-center gap-4">
        <div className={cn(
          "flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter px-2 py-0.5 rounded border transition-colors",
          isSandboxActive 
            ? "text-amber-400 bg-amber-950/30 border-amber-900/30"
            : "text-emerald-500 bg-emerald-950/30 border-emerald-900/30"
        )}>
          <ShieldCheck size={12} />
          {isSandboxActive ? "Sandbox Mode Active" : "Protocol Active"}
        </div>
        <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">
          {isSandboxActive 
            ? "isolated testing environment • no risk to bankroll"
            : "Disciplined Research Environment • No Guarantees • Process Enforcement Mode"}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-[10px] text-zinc-600">
          <Info size={12} />
          Skepticism Index: 100%
        </div>
        <button 
          onClick={toggleSandbox}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest transition-all",
            isSandboxActive
              ? "bg-emerald-600/20 text-emerald-400 border border-emerald-900/30 hover:bg-emerald-600/30"
              : "bg-amber-600/20 text-amber-400 border border-amber-900/30 hover:bg-amber-600/30"
          )}
        >
          <Power size={12} />
          {isSandboxActive ? "Exit Sandbox" : "Enter Sandbox"}
        </button>
      </div>
    </div>
  );
}
