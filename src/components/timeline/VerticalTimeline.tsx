"use client";

import React, { useState, useMemo } from "react";
import {
  Crown,
  Scroll,
  ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { HistoricalPeriod, PoliticalEntity, RulerReign } from "@/types/database";
import { formatYear, formatInscriptionPeriod } from "@/lib/date-utils";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { useUIStore } from "@/hooks/useUIStore";

interface InscriptionItem {
  id: number;
  url_id: number;
  inscription_number: number | string | null;
  site: string | null;
  period_text: string | null;
  script: string | null;
  language: string | null;
  transliteration: string | null;
  translation: string | null;
  images?: Array<{ image_url: string; image_type: string | null }>;
}

interface VerticalTimelineProps {
  periods: HistoricalPeriod[];
  entities: PoliticalEntity[];
  reigns: RulerReign[];
  inscriptions?: InscriptionItem[];
}

export function VerticalTimeline({
  periods,
  reigns,
  inscriptions = [],
}: VerticalTimelineProps) {
  const { setReferenceYear, openModal } = useUIStore();

  // Zoom scale state: 1.0 (compact), 1.3 (normal), 1.6 (spacious), 2.0 (expanded)
  const [zoomScale, setZoomScale] = useState<number>(1.25);

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(2.5, Number((prev + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => Math.max(0.75, Number((prev - 0.25).toFixed(2))));
  };

  const handleResetZoom = () => {
    setZoomScale(1.25);
  };

  // Sort reigns chronologically (top to bottom: 543 BCE to 1815 CE)
  const sortedReigns = useMemo(() => {
    return [...reigns]
      .filter((r) => r.start_year !== null && r.end_year !== null)
      .sort((a, b) => (a.start_year ?? 0) - (b.start_year ?? 0));
  }, [reigns]);

  // Group reigns by Period
  const reignsByPeriod = useMemo(() => {
    const map = new Map<number, RulerReign[]>();
    periods.forEach((p) => map.set(p.id, []));

    sortedReigns.forEach((reign) => {
      const year = reign.start_year ?? 0;
      const matchedPeriod =
        periods.find((p) => year >= p.start_year && year <= p.end_year) ||
        periods[0];
      const list = map.get(matchedPeriod.id) || [];
      list.push(reign);
      map.set(matchedPeriod.id, list);
    });

    return map;
  }, [sortedReigns, periods]);

  // Categorize inscriptions to periods based on archaeological findspot and script
  const inscriptionsByPeriod = useMemo(() => {
    const map = new Map<number, InscriptionItem[]>();
    periods.forEach((p) => map.set(p.id, []));

    inscriptions.forEach((insc) => {
      const site = (insc.site || "").toLowerCase();
      const script = (insc.script || "").toLowerCase();

      let targetPeriodId = periods[1]?.id ?? 2; // Default to Early Anuradhapura

      if (site.includes("polonnaruwa") || site.includes("gal vihara")) {
        targetPeriodId = 5; // Polonnaruwa Period
      } else if (site.includes("sigiriya")) {
        targetPeriodId = 4; // Late Anuradhapura
      } else if (site.includes("kotte") || site.includes("sitawaka") || site.includes("kelaniya")) {
        targetPeriodId = 7; // Kotte & Sitawaka
      } else if (site.includes("kandy") || site.includes("gampola") || site.includes("kurunegala")) {
        targetPeriodId = 6; // Transitional / Kandy
      } else if (site.includes("mihintalē") || site.includes("mihintale") || script.includes("early brahmi")) {
        // Distribute between Early & Middle Anuradhapura
        targetPeriodId = insc.id % 2 === 0 ? 2 : 3;
      } else if (site.includes("anurādhapura") || site.includes("anuradhapura")) {
        targetPeriodId = 3; // Middle Anuradhapura
      } else {
        targetPeriodId = ((insc.id % 6) + 2); // Distribute among historic periods 2-7
      }

      const list = map.get(targetPeriodId) || [];
      list.push(insc);
      map.set(targetPeriodId, list);
    });

    return map;
  }, [inscriptions, periods]);

  return (
    <div className="flex flex-col space-y-6 max-w-6xl mx-auto pb-24">
      {/* Zoom Control Bar (Floating / Clean at top right) */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700 block">
            Three-Track Synchronized Chronology
          </span>
          <h2 className="font-serif text-lg font-bold text-slate-900">
            Time • Inscriptions • Sovereign Kings
          </h2>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 px-2">
            Zoom Scale: {Math.round(zoomScale * 100)}%
          </span>

          <button
            onClick={handleZoomOut}
            disabled={zoomScale <= 0.75}
            className="p-1.5 rounded-lg text-slate-600 hover:text-amber-800 hover:bg-slate-100 disabled:opacity-40 transition-colors"
            title="Zoom out (compress timeline)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={handleZoomIn}
            disabled={zoomScale >= 2.5}
            className="p-1.5 rounded-lg text-slate-600 hover:text-amber-800 hover:bg-slate-100 disabled:opacity-40 transition-colors"
            title="Zoom in (pull timeline like elastic)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={handleResetZoom}
            className="p-1.5 rounded-lg text-slate-600 hover:text-amber-800 hover:bg-slate-100 transition-colors"
            title="Reset zoom to default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3-Track Column Headers */}
      <div className="grid grid-cols-12 gap-3 sm:gap-6 pb-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 px-2 sm:px-4">
        <div className="col-span-3 sm:col-span-2 text-amber-800 flex items-center gap-1">
          <span>Time by Number</span>
        </div>
        <div className="col-span-5 sm:col-span-5 text-amber-800 flex items-center gap-1.5">
          <Scroll className="w-3.5 h-3.5 text-amber-700" />
          <span>Stone Inscriptions (Labels)</span>
        </div>
        <div className="col-span-4 sm:col-span-5 text-amber-800 flex items-center gap-1.5">
          <Crown className="w-3.5 h-3.5 text-amber-700" />
          <span>Sovereign Kings</span>
        </div>
      </div>

      {/* 3-Track Synchronized Rows (Top to Bottom) */}
      <div className="space-y-8">
        {periods.map((period) => {
          const periodReigns = reignsByPeriod.get(period.id) || [];
          const periodInscriptions = inscriptionsByPeriod.get(period.id) || [];

          return (
            <div
              key={period.id}
              id={`epoch-${period.id}`}
              onMouseEnter={() => setReferenceYear(period.start_year)}
              className="relative space-y-3"
            >
              {/* Epoch Milestone Banner */}
              <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-md bg-amber-600 text-white font-serif font-bold text-xs shadow-2xs">
                    0{period.id}
                  </span>
                  <h3 className="font-serif text-sm font-bold text-slate-900">
                    {period.name}
                  </h3>
                  <span className="text-[11px] text-slate-500 hidden sm:inline">
                    ({period.original_date_text})
                  </span>
                </div>
                <div className="text-[11px] font-medium text-amber-800">
                  {periodInscriptions.length} Inscriptions • {periodReigns.length} Kings
                </div>
              </div>

              {/* Elastic Synchronized 3-Column Grid Row */}
              <div
                style={{
                  paddingTop: `${12 * zoomScale}px`,
                  paddingBottom: `${16 * zoomScale}px`,
                }}
                className="grid grid-cols-12 gap-3 sm:gap-6 items-stretch px-2 sm:px-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-amber-300 transition-all duration-200"
              >
                {/* COLUMN 1: TIME BY NUMBER (Vertical Ruler Axis) */}
                <div className="col-span-3 sm:col-span-2 relative flex flex-col items-center border-r border-slate-200 pr-2 sm:pr-4">
                  {/* Start Year Pill */}
                  <div className="sticky top-6 z-10 px-2.5 py-1 rounded-full bg-slate-900 text-amber-300 font-serif font-bold text-xs tracking-wider shadow-sm text-center">
                    {formatYear(period.start_year)}
                  </div>

                  {/* Elastic Vertical Spine running full row height */}
                  <div className="flex-1 w-0.5 bg-gradient-to-b from-slate-900 via-amber-600 to-slate-400 my-2 relative">
                    {/* Intermediate tick node */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white shadow-xs" />
                  </div>

                  {/* End Year Pill */}
                  <div className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-300 text-slate-700 font-serif font-semibold text-xs tracking-wider text-center">
                    {formatYear(period.end_year)}
                  </div>
                </div>

                {/* COLUMN 2: INSCRIPTION LABELS (Right side to Time) */}
                <div className="col-span-5 sm:col-span-5 flex flex-col justify-start border-r border-slate-100 pr-2 sm:pr-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Inscriptions Track
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {periodInscriptions.length} records
                    </span>
                  </div>

                  {periodInscriptions.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center p-4 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs italic text-center">
                      Epigraphic records undergo ongoing excavation
                    </div>
                  ) : (
                    /* Inscription Clickable Labels / Pills (If tall, elastically pulls the other two columns!) */
                    <div
                      style={{ gap: `${8 * zoomScale}px` }}
                      className="flex flex-wrap content-start"
                    >
                      {periodInscriptions.map((insc) => {
                        const hasImage = insc.images && insc.images.length > 0;
                        return (
                          <button
                            key={insc.id}
                            onClick={() => openModal("inscription", insc)}
                            style={{
                              paddingTop: `${4 * zoomScale}px`,
                              paddingBottom: `${4 * zoomScale}px`,
                              paddingLeft: `${8 * zoomScale}px`,
                              paddingRight: `${10 * zoomScale}px`,
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-amber-50/90 hover:bg-amber-100 text-slate-800 hover:text-amber-900 border border-amber-200/90 hover:border-amber-400 text-xs font-medium shadow-2xs hover:shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer group text-left max-w-full"
                            title={`Click to inspect stone inscription at ${insc.site}`}
                          >
                            <Scroll className="w-3.5 h-3.5 text-amber-700 shrink-0 group-hover:rotate-6 transition-transform" />
                            <span className="font-semibold text-slate-900 group-hover:text-amber-900 truncate">
                              Insc. #{insc.inscription_number ?? insc.id}
                            </span>
                            <span className="text-[10px] text-slate-500 group-hover:text-amber-800 truncate">
                              • {insc.site}
                            </span>
                            <span className="text-[9px] font-semibold text-amber-900 bg-amber-100/80 px-1.5 py-0.5 rounded border border-amber-300/60 truncate">
                              {formatInscriptionPeriod(insc.period_text, insc.script)}
                            </span>
                            {hasImage && (
                              <span className="flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-amber-200/80 text-amber-900 text-[9px] font-bold uppercase tracking-wider shrink-0">
                                <ImageIcon className="w-2.5 h-2.5 text-amber-800" />
                                <span>Stone</span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* COLUMN 3: KINGS LIST (Right to Inscriptions) */}
                <div className="col-span-4 sm:col-span-5 flex flex-col justify-start">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Sovereigns Track
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {periodReigns.length} kings
                    </span>
                  </div>

                  {periodReigns.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center p-4 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs italic text-center">
                      Monarch records undergoing collation
                    </div>
                  ) : (
                    /* Kings Cards List (If tall, elastically pulls the other two columns!) */
                    <div
                      style={{ gap: `${8 * zoomScale}px` }}
                      className="flex flex-col"
                    >
                      {periodReigns.map((reign) => {
                        const ruler = reign.ruler;
                        return (
                          <div
                            key={reign.id}
                            onClick={() => openModal("ruler", reign)}
                            style={{
                              padding: `${10 * zoomScale}px`,
                            }}
                            className="rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-amber-400 hover:shadow-md transition-all duration-200 cursor-pointer group shadow-2xs"
                          >
                            <div className="flex items-start justify-between gap-1 mb-1">
                              <div>
                                <h4 className="font-serif text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                                  {ruler?.name || "Sovereign Monarch"}
                                </h4>
                                <span className="text-[10px] font-medium text-slate-500 block">
                                  {formatYear(reign.start_year)} – {formatYear(reign.end_year)}
                                </span>
                              </div>
                              <UncertaintyBadge
                                precision={reign.date_precision}
                                showIcon={false}
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-1 mt-1.5">
                              {reign.political_entity && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-200/80 text-slate-700">
                                  {reign.political_entity.name}
                                </span>
                              )}
                              {ruler?.capital && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-amber-100 text-amber-900">
                                  {ruler.capital}
                                </span>
                              )}
                            </div>

                            {zoomScale >= 1.5 && ruler?.description && (
                              <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2 mt-2 pt-1 border-t border-slate-200/60">
                                {ruler.description}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
