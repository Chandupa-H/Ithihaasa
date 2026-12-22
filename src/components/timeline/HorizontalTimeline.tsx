"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Crown,
  Scroll,
  Landmark,
  ImageIcon,
} from "lucide-react";
import { HistoricalPeriod, PoliticalEntity, RulerReign } from "@/types/database";
import { formatYear, formatInscriptionPeriod } from "@/lib/date-utils";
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

interface HorizontalTimelineProps {
  periods: HistoricalPeriod[];
  entities: PoliticalEntity[];
  reigns: RulerReign[];
  inscriptions?: InscriptionItem[];
}

const MIN_YEAR = -560;
const MAX_YEAR = 1830;
const TOTAL_YEARS = MAX_YEAR - MIN_YEAR;

const KINGDOM_STYLES = [
  "bg-indigo-100 border-indigo-400 text-indigo-950 hover:bg-indigo-200",
  "bg-teal-100 border-teal-400 text-teal-950 hover:bg-teal-200",
  "bg-pink-100 border-pink-400 text-pink-950 hover:bg-pink-200",
  "bg-cyan-100 border-cyan-400 text-cyan-950 hover:bg-cyan-200",
  "bg-lime-100 border-lime-500 text-lime-950 hover:bg-lime-200",
  "bg-fuchsia-100 border-fuchsia-400 text-fuchsia-950 hover:bg-fuchsia-200",
  "bg-blue-100 border-blue-400 text-blue-950 hover:bg-blue-200",
  "bg-orange-100 border-orange-400 text-orange-950 hover:bg-orange-200",
];

function getPrecisionStyle(precision?: string | null) {
  const p = (precision || "").toLowerCase();
  if (p.includes("disputed")) {
    return "bg-amber-500 border-amber-700 border-dashed text-white hover:bg-amber-600";
  }
  if (p.includes("traditional")) {
    return "bg-purple-600 border-purple-800 text-white hover:bg-purple-700";
  }
  if (p.includes("approx")) {
    return "bg-sky-600 border-sky-800 text-white hover:bg-sky-700";
  }
  return "bg-emerald-600 border-emerald-800 text-white hover:bg-emerald-700";
}

function getInscriptionStyle(script?: string | null) {
  const s = (script || "").toLowerCase();
  if (s.includes("early brahmi")) {
    return "bg-orange-100 border-orange-400 text-orange-950 hover:bg-orange-200";
  }
  if (s.includes("late") || s.includes("later")) {
    return "bg-teal-100 border-teal-400 text-teal-950 hover:bg-teal-200";
  }
  return "bg-rose-100 border-rose-400 text-rose-950 hover:bg-rose-200";
}

export function HorizontalTimeline({
  periods,
  entities,
  reigns,
  inscriptions = [],
}: HorizontalTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { timelineSearch, referenceYear, setReferenceYear, openModal } = useUIStore();

  // Pixels per year (controls horizontal zoom cleanly)
  const [pxPerYear, setPxPerYear] = useState<number>(3.5);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, scrollLeft: 0 });

  const canvasWidth = Math.round(TOTAL_YEARS * pxPerYear);
  const yearToX = (year: number) => Math.round((year - MIN_YEAR) * pxPerYear);

  // Filter rulers by sidebar search
  const filteredReigns = useMemo(() => {
    const q = timelineSearch.trim().toLowerCase();
    return reigns
      .filter((r) => {
        if (r.start_year === null || r.end_year === null) return false;
        if (!q) return true;
        const name = r.ruler?.name?.toLowerCase() || "";
        const entity = r.political_entity?.name?.toLowerCase() || "";
        const alt = (r.ruler?.alternative_names || []).join(" ").toLowerCase();
        return name.includes(q) || entity.includes(q) || alt.includes(q);
      })
      .sort((a, b) => (a.start_year ?? 0) - (b.start_year ?? 0));
  }, [reigns, timelineSearch]);

  // Pack rulers into minimal non-overlapping horizontal lanes
  const { packedReigns, rulerLaneCount } = useMemo(() => {
    const laneEnds: number[] = [];
    const minVisualYears = Math.max(2, Math.round(48 / pxPerYear));

    const items = filteredReigns.map((r) => {
      const start = r.start_year ?? 0;
      const end = Math.max(r.end_year ?? start + 1, start + 1);
      const visualEnd = Math.max(end, start + minVisualYears);

      let lane = laneEnds.findIndex((laneEnd) => laneEnd < start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(visualEnd);
      } else {
        laneEnds[lane] = visualEnd;
      }

      return { ...r, lane, displayStart: start, displayEnd: end };
    });

    return { packedReigns: items, rulerLaneCount: Math.max(laneEnds.length, 1) };
  }, [filteredReigns, pxPerYear]);

  // Pack kingdoms (political entities) with valid years into minimal horizontal lanes
  const { packedEntities, entityLaneCount } = useMemo(() => {
    const valid = entities
      .filter((e) => e.start_year !== null && e.end_year !== null)
      .sort((a, b) => (a.start_year ?? 0) - (b.start_year ?? 0));

    const laneEnds: number[] = [];
    const items = valid.map((e) => {
      const start = e.start_year!;
      const end = Math.max(e.end_year!, start + 10);
      let lane = laneEnds.findIndex((laneEnd) => laneEnd < start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(end);
      } else {
        laneEnds[lane] = end;
      }
      return { ...e, lane, displayStart: start, displayEnd: end };
    });

    return { packedEntities: items, entityLaneCount: Math.max(laneEnds.length, 1) };
  }, [entities]);

  // Group filtered inscriptions by period so they appear cleanly along the horizontal axis
  const inscriptionsByPeriod = useMemo(() => {
    const q = timelineSearch.trim().toLowerCase();
    const map = new Map<number, InscriptionItem[]>();
    periods.forEach((p) => map.set(p.id, []));

    inscriptions.forEach((insc) => {
      if (q) {
        const site = (insc.site || "").toLowerCase();
        const trans = (insc.translation || "").toLowerCase();
        const num = String(insc.inscription_number || "");
        if (!site.includes(q) && !trans.includes(q) && !num.includes(q)) return;
      }

      const site = (insc.site || "").toLowerCase();
      const script = (insc.script || "").toLowerCase();
      let targetPeriodId = periods[1]?.id ?? 2;

      if (site.includes("polonnaruwa") || site.includes("gal vihara")) {
        targetPeriodId = 5;
      } else if (site.includes("sigiriya")) {
        targetPeriodId = 4;
      } else if (site.includes("kotte") || site.includes("sitawaka") || site.includes("kelaniya")) {
        targetPeriodId = 7;
      } else if (site.includes("kandy") || site.includes("gampola") || site.includes("kurunegala")) {
        targetPeriodId = 6;
      } else if (site.includes("mihintalē") || site.includes("mihintale") || script.includes("early brahmi")) {
        targetPeriodId = insc.id % 2 === 0 ? 2 : 3;
      } else if (site.includes("anurādhapura") || site.includes("anuradhapura")) {
        targetPeriodId = 3;
      } else {
        targetPeriodId = (insc.id % 6) + 2;
      }

      const list = map.get(targetPeriodId) || [];
      list.push(insc);
      map.set(targetPeriodId, list);
    });

    return map;
  }, [inscriptions, periods, timelineSearch]);

  // Adaptive year ticks (default 50-year intervals)
  const yearTicks = useMemo(() => {
    const step = pxPerYear >= 2.2 ? 50 : pxPerYear >= 1.2 ? 100 : 200;
    const ticks: number[] = [];
    const firstTick = Math.ceil(MIN_YEAR / step) * step;
    for (let y = firstTick; y <= MAX_YEAR; y += step) {
      ticks.push(y);
    }
    return ticks;
  }, [pxPerYear]);

  // Scroll helpers
  const scrollToYear = (year: number) => {
    if (!scrollRef.current) return;
    const halfView = scrollRef.current.clientWidth / 2;
    const targetX = Math.max(0, yearToX(year) - halfView);
    scrollRef.current.scrollTo({ left: targetX, behavior: "smooth" });
    setReferenceYear(year);
  };

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const centerPixel = scrollRef.current.scrollLeft + scrollRef.current.clientWidth / 2;
    const approxYear = Math.round(MIN_YEAR + centerPixel / pxPerYear);
    setReferenceYear(Math.max(MIN_YEAR, Math.min(MAX_YEAR, approxYear)));
  };

  useEffect(() => {
    handleScroll();
  }, [pxPerYear]);

  // Click-and-drag horizontal panning
  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    // Don't hijack button clicks
    if ((e.target as HTMLElement).closest("button")) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.pageX - scrollRef.current.offsetLeft,
      scrollLeft: scrollRef.current.scrollLeft,
    };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - dragStart.current.x) * 1.3;
    scrollRef.current.scrollLeft = dragStart.current.scrollLeft - walk;
  };

  const onMouseUpOrLeave = () => setIsDragging(false);

  const visiblePeriods = periods.filter((p) => p.end_year >= MIN_YEAR);

  return (
    <div className="flex flex-col h-full">
      {/* Simple Top Bar: Era Jumps + Zoom Controls */}
      <div className="px-4 sm:px-6 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Era Quick Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {visiblePeriods.map((p) => (
            <button
              key={p.id}
              onClick={() => scrollToYear(p.start_year)}
              className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 transition-colors whitespace-nowrap shrink-0"
            >
              {p.name.replace(" Period", "")}
            </button>
          ))}
        </div>

        {/* Pan & Zoom Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={() => scrollByAmount(-450)}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white transition-colors"
              title="Scroll left (earlier)"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollByAmount(450)}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white transition-colors"
              title="Scroll right (later)"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={() => setPxPerYear((z) => Math.max(1.5, Number((z - 1).toFixed(1))))}
              disabled={pxPerYear <= 1.5}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-40 transition-colors"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPxPerYear((z) => Math.min(10, Number((z + 1).toFixed(1))))}
              disabled={pxPerYear >= 10}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-40 transition-colors"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPxPerYear(3.5)}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white transition-colors"
              title="Reset zoom"
              aria-label="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Timeline Stage with Fixed Center Time-Measure Line */}
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50">
        {/* Center Vertical Time-Measure Line (renders behind labels) */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 z-0 flex flex-col items-center"
          aria-hidden="true"
        >
          <div className="w-0.5 flex-1 bg-rose-500/75" />
        </div>

        {/* Center Year Pill (stays readable on the top year axis) */}
        <div
          className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-30"
          aria-hidden="true"
        >
          <div className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tracking-wide shadow-md whitespace-nowrap">
            {formatYear(referenceYear)}
          </div>
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUpOrLeave}
          onMouseLeave={onMouseUpOrLeave}
          className={`relative z-10 flex-1 overflow-x-auto overflow-y-auto bg-transparent select-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
        <div
          style={{ width: `${canvasWidth}px` }}
          className="relative min-h-full pb-4"
        >
          {/* Subtle Vertical Grid Lines */}
          <div className="absolute inset-0 pointer-events-none">
            {yearTicks.map((year) => (
              <div
                key={`grid-${year}`}
                style={{ left: `${yearToX(year)}px` }}
                className="absolute top-0 bottom-0 border-l border-slate-200/70"
              />
            ))}
          </div>

          {/* 1. Sticky Horizontal Year Axis (50-year default intervals) */}
          <div className="sticky top-0 z-20 h-8 bg-white/95 backdrop-blur-sm border-b border-slate-200 relative">
            {yearTicks.map((year) => (
              <div
                key={`tick-${year}`}
                style={{ left: `${yearToX(year)}px` }}
                className="absolute top-0 bottom-0 flex items-center pl-1.5 border-l border-slate-300"
              >
                <span className="text-[10px] font-semibold text-slate-600 whitespace-nowrap">
                  {formatYear(year)}
                </span>
              </div>
            ))}
          </div>

          {/* 2. Historical Periods Band */}
          <div className="relative h-9 border-b border-slate-200 bg-transparent">
            {visiblePeriods.map((period) => {
              const startX = Math.max(0, yearToX(period.start_year));
              const endX = Math.min(canvasWidth, yearToX(period.end_year));
              const width = Math.max(40, endX - startX);
              return (
                <button
                  key={period.id}
                  onClick={() => scrollToYear(period.start_year)}
                  style={{ left: `${startX}px`, width: `${width - 4}px` }}
                  className="absolute top-1 bottom-1 px-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-left overflow-hidden transition-colors"
                  title={`${period.name} (${period.original_date_text})`}
                >
                  <span className="text-[11px] font-serif font-bold truncate block">
                    {period.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3. Kingdoms / Political Entities Track */}
          <div className="relative border-b border-slate-200 py-1.5 bg-transparent">
            <div className="sticky left-4 z-10 inline-flex items-center gap-1 px-2 py-0.5 mb-1 rounded bg-white/90 border border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500 shadow-2xs">
              <Landmark className="w-3 h-3 text-amber-700" />
              <span>Kingdoms</span>
            </div>

            <div
              className="relative"
              style={{ height: `${entityLaneCount * 24 + 4}px` }}
            >
              {packedEntities.map((entity, idx) => {
                const left = Math.max(0, yearToX(entity.displayStart));
                const width = Math.max(
                  72,
                  yearToX(entity.displayEnd) - left
                );
                return (
                  <button
                    key={entity.id}
                    onClick={() => openModal("entity", entity)}
                    style={{
                      left: `${left}px`,
                      top: `${entity.lane * 24}px`,
                      width: `${width}px`,
                    }}
                    className={`absolute h-5 px-2 rounded border text-[10px] font-medium shadow-2xs transition-colors flex items-center justify-between gap-1 overflow-hidden ${
                      KINGDOM_STYLES[idx % KINGDOM_STYLES.length]
                    }`}
                    title={`${entity.name} (${formatYear(entity.start_year)} – ${formatYear(entity.end_year)})`}
                  >
                    <span className="truncate font-semibold">{entity.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Sovereign Rulers Track (Compact labels so Inscriptions fit on screen) */}
          <div className="relative border-b border-slate-200 py-1.5">
            <div className="sticky left-4 z-10 inline-flex items-center gap-1 px-2 py-0.5 mb-1 rounded bg-white/90 border border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500 shadow-2xs">
              <Crown className="w-3 h-3 text-amber-700" />
              <span>Rulers ({packedReigns.length})</span>
            </div>

            <div
              className="relative"
              style={{ height: `${rulerLaneCount * 24 + 4}px` }}
            >
              {packedReigns.map((reign) => {
                const left = Math.max(0, yearToX(reign.displayStart));
                const rawWidth = yearToX(reign.displayEnd) - left;
                const width = Math.max(46, rawWidth);
                const rulerName = reign.ruler?.name || "Ruler";

                return (
                  <button
                    key={reign.id}
                    onClick={() => openModal("ruler", reign)}
                    style={{
                      left: `${left}px`,
                      top: `${reign.lane * 24}px`,
                      width: `${width}px`,
                    }}
                    className={`absolute h-5 px-1.5 rounded border text-[10px] font-medium shadow-2xs transition-all flex items-center gap-1 overflow-hidden text-left ${getPrecisionStyle(
                      reign.date_precision
                    )}`}
                    title={`${rulerName} (${formatYear(reign.start_year)} – ${formatYear(reign.end_year)})`}
                  >
                    <span className="truncate font-semibold">{rulerName}</span>
                    {width > 125 && (
                      <span className="text-[9px] opacity-70 truncate shrink-0">
                        {formatYear(reign.start_year)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Stone Inscriptions Track */}
          <div className="relative py-2 bg-amber-50/30">
            <div className="sticky left-4 z-10 inline-flex items-center gap-1 px-2 py-0.5 mb-1.5 rounded bg-white/90 border border-amber-200 text-[10px] font-bold uppercase tracking-wider text-amber-800 shadow-2xs">
              <Scroll className="w-3 h-3 text-amber-700" />
              <span>Stone Inscriptions</span>
            </div>

            <div className="relative min-h-[96px]">
              {visiblePeriods.map((period) => {
                const list = inscriptionsByPeriod.get(period.id) || [];
                if (list.length === 0) return null;
                const left = Math.max(0, yearToX(period.start_year));
                const width = Math.max(
                  220,
                  yearToX(period.end_year) - left - 12
                );

                return (
                  <div
                    key={`insc-group-${period.id}`}
                    style={{ left: `${left}px`, width: `${width}px` }}
                    className="absolute top-0 flex flex-wrap gap-1 pr-3"
                  >
                    {list.slice(0, 12).map((insc) => {
                      const hasImage = insc.images && insc.images.length > 0;
                      return (
                        <button
                          key={insc.id}
                          onClick={() => openModal("inscription", insc)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] shadow-2xs transition-colors max-w-[200px] ${getInscriptionStyle(
                            insc.script
                          )}`}
                          title={`Inscription #${insc.inscription_number ?? insc.id} • ${insc.site} (${formatInscriptionPeriod(insc.period_text, insc.script)})`}
                        >
                          <Scroll className="w-3 h-3 shrink-0 opacity-80" />
                          <span className="font-bold shrink-0">
                            #{insc.inscription_number ?? insc.id}
                          </span>
                          <span className="text-[10px] opacity-85 truncate">
                            {insc.site}
                          </span>
                          {hasImage && (
                            <ImageIcon className="w-2.5 h-2.5 shrink-0 opacity-90" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Minimal Bottom Legend Bar */}
      <div className="px-4 sm:px-6 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 border border-emerald-800" />
            Attested
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-600 border border-sky-800" />
            Approximate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 border border-amber-700 border-dashed" />
            Disputed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-purple-600 border border-purple-800" />
            Traditional
          </span>
        </div>
        <span className="hidden sm:inline text-slate-400">
          Drag horizontally or use arrows to explore · Click any item for details
        </span>
      </div>
    </div>
  );
}
