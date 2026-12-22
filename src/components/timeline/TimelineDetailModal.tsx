"use client";

import React from "react";
import Link from "next/link";
import { X, Crown, Landmark, Scroll, ExternalLink, AlertTriangle, ShieldCheck } from "lucide-react";
import { RulerReign } from "@/types/database";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { HistoricalDate } from "@/components/shared/HistoricalDate";

interface TimelineDetailModalProps {
  reign: RulerReign | null;
  onClose: () => void;
}

export function TimelineDetailModal({ reign, onClose }: TimelineDetailModalProps) {
  if (!reign) return null;

  const ruler = reign.ruler;
  const entity = reign.political_entity;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-stone-950/98 border-l border-amber-500/20 shadow-2xl p-6 flex flex-col overflow-y-auto backdrop-blur-xl animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-start justify-between pb-4 border-b border-stone-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Crown className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
              Ruler Chronicle
            </span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-stone-100">
            {ruler?.name || "Historical Ruler"}
          </h2>
          {ruler?.alternative_names && ruler.alternative_names.length > 0 && (
            <p className="text-xs text-stone-400 italic">
              Also known as: {ruler.alternative_names.join(", ")}
            </p>
          )}
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors"
          aria-label="Close details"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body Details */}
      <div className="py-5 space-y-5 flex-1">
        {/* Reign & Entity Box */}
        <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800/80 space-y-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-stone-400 font-medium">
              Reign Period
            </span>
            <div className="flex items-center justify-between mt-1">
              <HistoricalDate
                startYear={reign.start_year}
                endYear={reign.end_year}
                originalText={reign.original_date_text}
                className="text-lg font-serif font-bold text-amber-300"
              />
              <UncertaintyBadge precision={reign.date_precision} />
            </div>
          </div>

          {entity && (
            <div className="pt-3 border-t border-stone-800/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-amber-500/70" />
                <span className="text-xs text-stone-300 font-medium">{entity.name}</span>
              </div>
              <Link
                href={`/political-entities/${entity.id}`}
                className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
              >
                <span>View Kingdom</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          )}

          {ruler?.capital && (
            <div className="text-xs text-stone-400">
              <span className="text-stone-400">Royal Capital:</span>{" "}
              <span className="text-stone-200 font-medium">{ruler.capital}</span>
            </div>
          )}
        </div>

        {/* Ruler Biography / Description */}
        {ruler?.description && (
          <div className="space-y-1.5">
            <h4 className="text-xs uppercase tracking-wider text-stone-400 font-semibold">
              Historical Account
            </h4>
            <p className="text-xs text-stone-300 leading-relaxed bg-stone-900/30 p-3.5 rounded-lg border border-stone-800/60 text-justify">
              {ruler.description}
            </p>
          </div>
        )}

        {/* Epigraphic Attestation */}
        {ruler?.epigraphic_attestation && (
          <div className="p-3.5 rounded-lg bg-stone-900/50 border border-stone-800/80 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-300">
              <Scroll className="w-3.5 h-3.5 text-amber-400" />
              <span>Epigraphic Attestation</span>
            </div>
            <p className="text-xs text-stone-400 capitalize">
              Status: <span className="text-stone-200 font-medium">{ruler.epigraphic_attestation.replace(/_/g, " ")}</span>
            </p>
            {ruler.epigraphic_note && (
              <p className="text-[11px] text-stone-400 mt-1 italic">
                {ruler.epigraphic_note}
              </p>
            )}
          </div>
        )}

        {/* Uncertainty Notes */}
        {ruler?.uncertainty_notes && (
          <div className="p-3.5 rounded-lg bg-amber-500/5 border border-amber-500/20 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Chronological Uncertainty & Debate</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed text-justify">
              {ruler.uncertainty_notes}
            </p>
          </div>
        )}

        {/* Attestation Status */}
        <div className="flex items-center gap-2 p-3 rounded-lg bg-stone-900/40 border border-stone-800 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-stone-400">
            Historical Status:{" "}
            <span className="text-stone-200 font-medium capitalize">
              {ruler?.historical_status || "Documented"}
            </span>
          </span>
        </div>
      </div>

      {/* Footer Navigation */}
      {ruler && (
        <div className="pt-4 border-t border-stone-800">
          <Link
            href={`/rulers/${ruler.id}`}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-semibold text-xs tracking-wider uppercase transition-all shadow-lg shadow-amber-950/40"
          >
            <span>Explore Full Ruler Dossier</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
