import React from "react";
import { getUncertaintyColor } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

interface UncertaintyBadgeProps {
  precision?: string | null;
  className?: string;
  showIcon?: boolean;
}

export function UncertaintyBadge({
  precision,
  className,
  showIcon = true,
}: UncertaintyBadgeProps) {
  if (!precision) return null;

  const { badgeBg, badgeText, badgeBorder } = getUncertaintyColor(precision);

  const label =
    precision.charAt(0).toUpperCase() + precision.slice(1).replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border tracking-wide uppercase",
        badgeBg,
        badgeText,
        badgeBorder,
        className
      )}
      title={`Chronological confidence: ${label}`}
    >
      {showIcon && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full", {
            "bg-amber-400 animate-pulse": precision.includes("disputed"),
            "bg-purple-400": precision.includes("traditional"),
            "bg-sky-400": precision.includes("approx"),
            "bg-emerald-400": !precision.includes("disputed") && !precision.includes("traditional") && !precision.includes("approx"),
          })}
        />
      )}
      {label}
    </span>
  );
}
