import React from 'react';

export const RiskLegend: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 mb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Civic Risk Legend
        </h4>
        <span className="text-[10px] text-slate-400 font-medium">500m Context Weighted</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50/70 p-2 border border-emerald-200/60">
          <span className="h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" />
          <div>
            <div className="font-semibold text-emerald-950">LOW (0–25)</div>
            <div className="text-[10px] text-emerald-700">Routine maintenance</div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-amber-50/70 p-2 border border-amber-200/60">
          <span className="h-3 w-3 rounded-full bg-amber-500 ring-2 ring-amber-200 shrink-0" />
          <div>
            <div className="font-semibold text-amber-950">MODERATE (26–50)</div>
            <div className="text-[10px] text-amber-700">Scheduled response</div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-orange-50/70 p-2 border border-orange-200/60">
          <span className="h-3 w-3 rounded-full bg-orange-500 ring-2 ring-orange-200 shrink-0" />
          <div>
            <div className="font-semibold text-orange-950">HIGH (51–75)</div>
            <div className="text-[10px] text-orange-700">Priority repair (24h)</div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-rose-50/70 p-2 border border-rose-200/60">
          <span className="h-3 w-3 rounded-full bg-rose-600 ring-2 ring-rose-300 shrink-0 animate-pulse" />
          <div>
            <div className="font-semibold text-rose-950">CRITICAL (76–100)</div>
            <div className="text-[10px] text-rose-700">Immediate emergency</div>
          </div>
        </div>
      </div>
    </div>
  );
};
