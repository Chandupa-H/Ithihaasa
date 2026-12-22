import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  badge?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  description,
  icon: Icon,
  badge,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-stone-800/80 bg-stone-900/40 p-5 backdrop-blur-xs hover:border-amber-500/30 transition-all duration-300 group shadow-lg shadow-black/40",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            {label}
          </p>
          <p className="font-serif text-3xl font-bold tracking-tight text-stone-100 group-hover:text-amber-300 transition-colors">
            {value}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(description || badge) && (
        <div className="mt-3 flex items-center justify-between text-xs text-stone-400 pt-3 border-t border-stone-800/60">
          {description && <span className="truncate">{description}</span>}
          {badge && (
            <span className="px-2 py-0.5 rounded-full bg-stone-800 text-[10px] uppercase tracking-wider text-stone-300 shrink-0">
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
