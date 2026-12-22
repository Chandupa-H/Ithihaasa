import React from "react";
import { formatYearRange, formatYear } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

interface HistoricalDateProps {
  startYear?: number | null;
  endYear?: number | null;
  originalText?: string | null;
  className?: string;
  yearOnly?: boolean;
}

export function HistoricalDate({
  startYear,
  endYear,
  originalText,
  className,
  yearOnly = false,
}: HistoricalDateProps) {
  let display = "";

  if (yearOnly && startYear !== undefined) {
    display = formatYear(startYear);
  } else {
    display = formatYearRange(startYear, endYear, originalText);
  }

  return (
    <span className={cn("font-medium tracking-wide text-slate-900", className)}>
      {display}
    </span>
  );
}
