import React from "react";

export function TimelineLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4 py-2 px-3 rounded-lg bg-stone-900/60 border border-stone-800 text-xs text-stone-300">
      <span className="font-semibold text-stone-400 uppercase tracking-wider text-[10px]">
        Chronology Key:
      </span>

      <div className="flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-emerald-500/80 border border-emerald-400/40" />
        <span>Attested / Firm</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-sky-500/80 border border-sky-400/40" />
        <span>Approximate</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-amber-500/80 border border-amber-400/40 border-dashed" />
        <span>Disputed</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-purple-500/80 border border-purple-400/40" />
        <span>Traditional Chronicle</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-stone-600/80 border border-stone-500/40" />
        <span>Uncertain</span>
      </div>

      <div className="ml-auto text-[11px] text-stone-400 hidden md:block">
        Astronomical reckoning (negative = BCE, 0 = 1 BCE)
      </div>
    </div>
  );
}
