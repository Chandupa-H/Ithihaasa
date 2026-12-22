"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Crown,
  Landmark,
  Scroll,
  ExternalLink,
  Clock,
  Calendar,
  AlertTriangle,
  MapPin,
  ImageIcon,
} from "lucide-react";
import { useUIStore } from "@/hooks/useUIStore";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { HistoricalDate } from "@/components/shared/HistoricalDate";
import { formatInscriptionPeriod } from "@/lib/date-utils";

export function CenteredDetailModal() {
  const { selectedModalItem, closeModal } = useUIStore();
  const [activeTab, setActiveTab] = useState<"overview" | "inscriptions">("overview");

  useEffect(() => {
    setActiveTab("overview");

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedModalItem, closeModal]);

  if (!selectedModalItem) return null;

  const { type, data } = selectedModalItem;

  const isRuler = type === "ruler";
  const ruler = isRuler ? data.ruler || data : null;
  const reign = isRuler ? (data.start_year !== undefined ? data : null) : null;
  const entity = isRuler ? data.political_entity || ruler?.political_entity_context : null;

  const relatedInscriptions = data.inscriptions || data.related_inscriptions || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      {/* Glass Backdrop Effect covering the rest of the application */}
      <div
        className="glass-backdrop fixed inset-0 transition-opacity"
        onClick={closeModal}
        aria-hidden="true"
      />

      {/* Centered Modal Card */}
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-200/60 shrink-0">
              {isRuler ? (
                <Crown className="w-4 h-4" />
              ) : type === "inscription" ? (
                <Scroll className="w-4 h-4" />
              ) : (
                <Landmark className="w-4 h-4" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-lg font-bold text-slate-900 truncate">
                  {isRuler
                    ? ruler?.name
                    : type === "inscription"
                    ? `Inscription #${data.inscription_number ?? data.id}`
                    : data.name}
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 hidden sm:inline shrink-0">
                  {isRuler
                    ? "Monarch"
                    : type === "inscription"
                    ? "Stone Inscription"
                    : "Kingdom"}
                </span>
              </div>
              {ruler?.alternative_names && ruler.alternative_names.length > 0 && (
                <p className="text-[11px] text-slate-500 italic truncate">
                  {ruler.alternative_names.join(", ")}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={closeModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors shrink-0"
            aria-label="Close popup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tabs if Ruler has Inscriptions */}
        {isRuler && (
          <div className="flex items-center px-6 border-b border-slate-100 bg-white text-xs font-medium text-slate-600 gap-4 shrink-0">
            <button
              onClick={() => setActiveTab("overview")}
              className={`py-2.5 border-b-2 transition-colors ${
                activeTab === "overview"
                  ? "border-amber-600 text-amber-800 font-semibold"
                  : "border-transparent hover:text-slate-900"
              }`}
            >
              Chronicle Overview
            </button>
            <button
              onClick={() => setActiveTab("inscriptions")}
              className={`py-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "inscriptions"
                  ? "border-amber-600 text-amber-800 font-semibold"
                  : "border-transparent hover:text-slate-900"
              }`}
            >
              <Scroll className="w-3.5 h-3.5" />
              <span>Stone Inscriptions & Rubbings</span>
              {relatedInscriptions.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px]">
                  {relatedInscriptions.length}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isRuler && activeTab === "overview" && (
            <>
              {/* Reign & Kingdom Info */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Reign Duration
                  </span>
                  <div className="text-base font-serif font-bold text-slate-900">
                    <HistoricalDate
                      startYear={reign?.start_year ?? ruler?.birth_year}
                      endYear={reign?.end_year ?? ruler?.death_year}
                      originalText={reign?.original_date_text ?? ruler?.original_date_text}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <UncertaintyBadge precision={reign?.date_precision ?? ruler?.date_precision} />
                </div>
              </div>

              {/* Capital & Entity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {entity && (
                  <div className="p-3 rounded-lg border border-slate-200 bg-white">
                    <span className="text-slate-500 font-medium block mb-0.5">Sovereign Realm:</span>
                    <span className="font-semibold text-slate-800">
                      {typeof entity === "string" ? entity : entity.name}
                    </span>
                  </div>
                )}
                {ruler?.capital && (
                  <div className="p-3 rounded-lg border border-slate-200 bg-white">
                    <span className="text-slate-500 font-medium block mb-0.5">Royal Capital:</span>
                    <span className="font-semibold text-slate-800">{ruler.capital}</span>
                  </div>
                )}
              </div>

              {/* Historical Description */}
              {ruler?.description && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Chronicle Account
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed text-justify bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                    {ruler.description}
                  </p>
                </div>
              )}

              {/* Epigraphic Attestation */}
              {ruler?.epigraphic_attestation && (
                <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-200/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                    <Scroll className="w-3.5 h-3.5 text-amber-700" />
                    <span>Epigraphic Attestation: {ruler.epigraphic_attestation.replace(/_/g, " ")}</span>
                  </div>
                  {ruler.epigraphic_note && (
                    <p className="text-xs text-slate-600 italic">
                      {ruler.epigraphic_note}
                    </p>
                  )}
                </div>
              )}

              {/* Uncertainty Notes */}
              {ruler?.uncertainty_notes && (
                <div className="p-3.5 rounded-lg bg-rose-50/50 border border-rose-200/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Chronological Debates & Discrepancies</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed text-justify">
                    {ruler.uncertainty_notes}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Inscriptions / Stone Rubbing Tab for Ruler */}
          {isRuler && activeTab === "inscriptions" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Ancient cave donative texts and rock edicts contemporary with or citing{" "}
                <span className="font-semibold text-slate-900">{ruler?.name}</span>.
              </p>

              {relatedInscriptions.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center space-y-2">
                  <ImageIcon className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs text-slate-600">
                    Explore all 1,534 rock inscriptions in the full epigraphic archive.
                  </p>
                  <Link
                    href={`/inscriptions?q=${encodeURIComponent(ruler?.name || "")}`}
                    className="inline-flex items-center gap-1 text-xs text-amber-700 font-semibold hover:underline"
                  >
                    <span>Search Epigraphic Database for {ruler?.name}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {relatedInscriptions.map((insc: any) => (
                    <div
                      key={insc.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-sm font-bold text-slate-900">
                          Inscription #{insc.inscription_number ?? insc.id} ({insc.site})
                        </span>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                          {insc.script || "Early Brahmi"}
                        </span>
                      </div>

                      {/* Time / Chronology indicator */}
                      <div className="flex items-center gap-1.5 text-xs text-amber-900 font-semibold bg-amber-50 px-2.5 py-1 rounded border border-amber-200/80">
                        <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>Date: {formatInscriptionPeriod(insc.period_text, insc.script)}</span>
                      </div>

                      {/* Stone Image / Estampage */}
                      {insc.images && insc.images.length > 0 && (
                        <div className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center p-2">
                          <img
                            src={insc.images[0].image_url}
                            alt={`Stone inscription rubbing for ${insc.site}`}
                            className="w-full max-h-64 object-contain"
                            loading="lazy"
                          />
                        </div>
                      )}

                      {insc.transliteration && (
                        <div className="font-mono text-xs text-slate-800 bg-white p-2.5 rounded border border-slate-200">
                          {insc.transliteration}
                        </div>
                      )}

                      {insc.translation && (
                        <p className="text-xs text-slate-700 italic">
                          &ldquo;{insc.translation}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Inscription Direct View (When clicked on the timeline or directly) */}
          {type === "inscription" && (
            <div className="space-y-3.5">
              {/* Compact Metadata Strip: Time, Site, Script, Code */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 font-semibold text-amber-950">
                  <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{formatInscriptionPeriod(data.period_text, data.script)}</span>
                  {data.period_text && (
                    <span className="text-[10px] font-mono font-normal text-amber-800/80">
                      ({data.period_text})
                    </span>
                  )}
                </span>

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{data.site || "Archaeological Findspot"}</span>
                </span>

                {data.script && (
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 font-medium">
                    {data.script}
                  </span>
                )}
              </div>

              {/* Stone Estampage Image(s) */}
              {data.images && data.images.length > 0 ? (
                <div className="space-y-2.5">
                  {data.images.map((img: { id?: number; image_url: string; image_type?: string | null }, idx: number) => (
                    <div
                      key={img.id ?? idx}
                      className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 shadow-md"
                    >
                      <a
                        href={img.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full flex items-center justify-center p-2 hover:opacity-95 transition-opacity"
                        title="Click to open full resolution stone inscription image"
                      >
                        <img
                          src={img.image_url}
                          alt={`Stone inscription rubbing for ${data.site || "inscription"}`}
                          className="w-full max-h-80 object-contain"
                        />
                      </a>
                      <div className="px-3 py-1.5 bg-white border-t border-slate-200 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 capitalize">
                          {img.image_type || "Archival stone estampage rubbing"}
                        </span>
                        <a
                          href={img.image_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-amber-700 font-semibold hover:underline inline-flex items-center gap-1"
                        >
                          <span>Full Resolution</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                  No photographic estampage scan cataloged for this record.
                </div>
              )}

              {/* Roman Transliteration */}
              {data.transliteration && (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Roman Transliteration
                  </span>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs md:text-sm text-slate-900 select-all whitespace-pre-wrap leading-relaxed">
                    {data.transliteration}
                  </div>
                </div>
              )}

              {/* English Translation */}
              {data.translation && (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Epigraphical Translation
                  </span>
                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs md:text-sm text-slate-800 italic leading-relaxed">
                    &ldquo;{data.translation}&rdquo;
                  </div>
                </div>
              )}

              {data.publication && (
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  Publication: {data.publication}
                </div>
              )}
            </div>
          )}

          {/* Political Entity / Kingdom Direct View */}
          {type === "entity" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Historical Span
                  </span>
                  <div className="text-base font-serif font-bold text-slate-900">
                    <HistoricalDate
                      startYear={data.start_year}
                      endYear={data.end_year}
                      originalText={data.original_date_text}
                    />
                  </div>
                </div>
                <UncertaintyBadge precision={data.date_precision} />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Overview
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                  {data.description ||
                    "Historical Sri Lankan political entity documented in primary chronicles and epigraphic records."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between shrink-0 text-xs">
          {isRuler && ruler?.id ? (
            <Link
              href={`/rulers/${ruler.id}`}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-700 hover:text-amber-800 transition-colors"
            >
              <span>Open Complete Ruler Dossier</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          ) : type === "inscription" && data.url_id ? (
            <Link
              href={`/inscriptions/${data.url_id}`}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-700 hover:text-amber-800 transition-colors"
            >
              <span>View Full Inscription Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          ) : type === "entity" && data.id ? (
            <Link
              href={`/political-entities/${data.id}`}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-700 hover:text-amber-800 transition-colors"
            >
              <span>Explore Kingdom & Rulers</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <span className="text-slate-400">Itihaasa Epigraphic Archive</span>
          )}

          <button
            onClick={closeModal}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
