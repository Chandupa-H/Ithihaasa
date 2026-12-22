"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Calendar,
  Filter,
  Search,
  Info,
} from "lucide-react";
import { HistoricalPeriod, PoliticalEntity, RulerReign } from "@/types/database";
import { formatYear } from "@/lib/date-utils";
import { TimelineLegend } from "./TimelineLegend";
import { TimelineDetailModal } from "./TimelineDetailModal";

interface TimelineCanvasProps {
  periods: HistoricalPeriod[];
  entities: PoliticalEntity[];
  reigns: RulerReign[];
}

export function TimelineCanvas({
  periods,
  entities,
  reigns,
}: TimelineCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // States
  const [selectedEntityId, setSelectedEntityId] = useState<number | "all">("all");
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReign, setSelectedReign] = useState<RulerReign | null>(null);

  // Filtered reigns
  const filteredReigns = useMemo(() => {
    return reigns.filter((r) => {
      // Must have valid years
      if (r.start_year === null || r.end_year === null) return false;

      // Entity filter
      if (selectedEntityId !== "all" && r.political_entity_id !== selectedEntityId) {
        return false;
      }

      // Period filter
      if (selectedPeriodId !== "all") {
        const p = periods.find((p) => p.id === selectedPeriodId);
        if (p) {
          // Check overlap
          if (r.end_year < p.start_year || r.start_year > p.end_year) {
            return false;
          }
        }
      }

      // Search query filter
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase();
        const rulerName = r.ruler?.name.toLowerCase() || "";
        const entityName = r.political_entity?.name.toLowerCase() || "";
        const altNames = (r.ruler?.alternative_names || []).join(" ").toLowerCase();
        if (
          !rulerName.includes(q) &&
          !entityName.includes(q) &&
          !altNames.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [reigns, selectedEntityId, selectedPeriodId, searchQuery, periods]);

  // Pack reigns into non-overlapping tracks/lanes
  const packedReigns = useMemo(() => {
    const sorted = [...filteredReigns].sort(
      (a, b) => (a.start_year ?? 0) - (b.start_year ?? 0)
    );
    const lanes: number[] = []; // stores end_year of current occupant of each lane

    return sorted.map((reign) => {
      const start = reign.start_year ?? 0;
      const end = Math.max(reign.end_year ?? start + 1, start + 3); // ensure minimal span

      let assignedLane = -1;
      for (let i = 0; i < lanes.length; i++) {
        if (lanes[i] < start) {
          assignedLane = i;
          lanes[i] = end;
          break;
        }
      }

      if (assignedLane === -1) {
        assignedLane = lanes.length;
        lanes.push(end);
      }

      return {
        ...reign,
        lane: assignedLane,
        displayStart: start,
        displayEnd: end,
      };
    });
  }, [filteredReigns]);

  const maxLanes = useMemo(() => {
    return Math.max(...packedReigns.map((r) => r.lane), 0) + 1;
  }, [packedReigns]);

  // D3 Render & Zoom Controller ref
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = Math.max(560, maxLanes * 36 + 180);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // clear on rerender

    svg.attr("width", width).attr("height", height);

    // Initial domain spans from Vijaya (-550) to British annexation of Kandy (1820)
    const initialDomain: [number, number] = [-560, 1825];

    // Scales
    const xScale = d3.scaleLinear().domain(initialDomain).range([50, width - 50]);

    // Format tick values for BCE / CE
    const formatTick = (d: d3.NumberValue) => {
      const year = Number(d);
      return formatYear(year);
    };

    // Main Chart Container
    const g = svg.append("g").attr("class", "timeline-chart");

    // Grid lines group
    const gridGroup = g.append("g").attr("class", "grid-lines");

    // Axis groups
    const axisGroupTop = g.append("g").attr("class", "axis axis-top").attr("transform", "translate(0, 36)");
    const axisGroupBottom = g.append("g").attr("class", "axis axis-bottom").attr("transform", `translate(0, ${height - 30})`);

    // Periods band (Y: 50 to 90)
    const periodsGroup = g.append("g").attr("class", "periods-group");

    // Rulers group (Y: 110 onwards)
    const rulersGroup = g.append("g").attr("class", "rulers-group");

    // Render Function on Zoom/Pan
    const render = (newXScale: d3.ScaleLinear<number, number>) => {
      // 1. Axes
      const xAxisTop = d3.axisTop(newXScale).ticks(width / 130).tickFormat(formatTick);
      const xAxisBottom = d3.axisBottom(newXScale).ticks(width / 130).tickFormat(formatTick);

      axisGroupTop.call(xAxisTop as any);
      axisGroupBottom.call(xAxisBottom as any);

      // Style axes
      svg.selectAll(".axis text")
        .attr("fill", "#a8a29e")
        .attr("font-size", "11px")
        .attr("font-family", "inherit");
      svg.selectAll(".axis line").attr("stroke", "#44403c");
      svg.selectAll(".axis path").attr("stroke", "#57534e");

      // 2. Vertical Gridlines
      gridGroup.selectAll("line").remove();
      const ticks = newXScale.ticks(width / 130);
      gridGroup
        .selectAll("line")
        .data(ticks)
        .enter()
        .append("line")
        .attr("x1", (d) => newXScale(d))
        .attr("x2", (d) => newXScale(d))
        .attr("y1", 40)
        .attr("y2", height - 35)
        .attr("stroke", "#292524")
        .attr("stroke-dasharray", "2,3")
        .attr("stroke-width", 1);

      // 3. Historical Periods Track
      const periodColors = [
        "#854d0e", // amber-800
        "#9a3412", // orange-800
        "#1e3a8a", // blue-900
        "#065f46", // emerald-800
        "#581c87", // purple-900
        "#831843", // pink-900
        "#14532d", // green-900
        "#3f3f46", // zinc-700
      ];

      periodsGroup.selectAll("*").remove();
      periods.forEach((period, idx) => {
        const x1 = Math.max(50, newXScale(period.start_year));
        const x2 = Math.min(width - 50, newXScale(period.end_year));
        const pWidth = Math.max(0, x2 - x1);

        if (pWidth <= 0) return;

        const pColor = periodColors[idx % periodColors.length];
        const pGroup = periodsGroup.append("g").attr("class", "period-band");

        // Period rectangle
        pGroup
          .append("rect")
          .attr("x", x1)
          .attr("y", 50)
          .attr("width", pWidth)
          .attr("height", 32)
          .attr("rx", 5)
          .attr("fill", pColor)
          .attr("fill-opacity", 0.35)
          .attr("stroke", pColor)
          .attr("stroke-width", 1.5)
          .attr("cursor", "pointer")
          .on("click", () => {
            // Focus zoom on this period
            if (zoomBehaviorRef.current && svgRef.current) {
              const span = period.end_year - period.start_year;
              const buffer = span * 0.1;
              const targetDomain: [number, number] = [
                period.start_year - buffer,
                period.end_year + buffer,
              ];
              const scale = (initialDomain[1] - initialDomain[0]) / (targetDomain[1] - targetDomain[0]);
              const mid = (targetDomain[0] + targetDomain[1]) / 2;
              const tx = width / 2 - xScale(mid) * scale;

              d3.select(svgRef.current)
                .transition()
                .duration(750)
                .call(
                  zoomBehaviorRef.current.transform as any,
                  d3.zoomIdentity.translate(tx, 0).scale(scale)
                );
            }
          });

        // Period Label
        if (pWidth > 45) {
          pGroup
            .append("text")
            .attr("x", x1 + pWidth / 2)
            .attr("y", 70)
            .attr("text-anchor", "middle")
            .attr("fill", "#fef08a")
            .attr("font-size", pWidth > 120 ? "11px" : "10px")
            .attr("font-weight", "600")
            .attr("pointer-events", "none")
            .text(
              pWidth > 150
                ? `${period.name}`
                : period.name.split(" ")[0]
            );
        }
      });

      // 4. Ruler Reigns Bands
      rulersGroup.selectAll("*").remove();

      packedReigns.forEach((reign) => {
        const x1 = newXScale(reign.displayStart);
        const x2 = newXScale(reign.displayEnd);
        const barWidth = Math.max(18, x2 - x1);
        const yPos = 100 + reign.lane * 36;

        // Skip if outside viewport
        if (x2 < 0 || x1 > width) return;

        const precision = (reign.date_precision || "").toLowerCase();
        let fillColor = "#0284c7"; // default sky
        let strokeColor = "#38bdf8";

        if (precision.includes("disputed")) {
          fillColor = "#b45309";
          strokeColor = "#f59e0b";
        } else if (precision.includes("traditional")) {
          fillColor = "#6b21a8";
          strokeColor = "#c084fc";
        } else if (precision.includes("approx")) {
          fillColor = "#0369a1";
          strokeColor = "#38bdf8";
        } else {
          fillColor = "#047857";
          strokeColor = "#34d399";
        }

        const rGroup = rulersGroup
          .append("g")
          .attr("class", "ruler-item")
          .attr("cursor", "pointer")
          .on("click", () => {
            setSelectedReign(reign);
          });

        // Bar
        rGroup
          .append("rect")
          .attr("x", x1)
          .attr("y", yPos)
          .attr("width", barWidth)
          .attr("height", 26)
          .attr("rx", 4)
          .attr("fill", fillColor)
          .attr("fill-opacity", 0.65)
          .attr("stroke", strokeColor)
          .attr("stroke-width", precision.includes("disputed") ? 1.5 : 1)
          .attr("stroke-dasharray", precision.includes("disputed") ? "4,3" : "none")
          .attr("class", "transition-all duration-150 hover:brightness-125 hover:fill-opacity-95");

        // Ruler Name Text
        if (barWidth > 24) {
          const rulerName = reign.ruler?.name || "Ruler";
          const maxChar = Math.floor(barWidth / 7.5);
          const truncated =
            rulerName.length > maxChar && maxChar > 4
              ? rulerName.slice(0, maxChar - 2) + "…"
              : rulerName;

          rGroup
            .append("text")
            .attr("x", x1 + 6)
            .attr("y", yPos + 17)
            .attr("fill", "#f5f5f4")
            .attr("font-size", "11px")
            .attr("font-weight", "500")
            .attr("pointer-events", "none")
            .text(truncated);
        }
      });
    };

    // Zoom setup
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.6, 60])
      .translateExtent([
        [-width * 2, 0],
        [width * 3, height],
      ])
      .on("zoom", (event) => {
        const newXScale = event.transform.rescaleX(xScale);
        render(newXScale);
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    // Initial render
    render(xScale);

    // Cleanup
    return () => {
      svg.selectAll("*").remove();
    };
  }, [periods, packedReigns, maxLanes]);

  // Controls handler
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(350)
        .call(zoomBehaviorRef.current.scaleBy as any, 1.4);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(350)
        .call(zoomBehaviorRef.current.scaleBy as any, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(500)
        .call(zoomBehaviorRef.current.transform as any, d3.zoomIdentity);
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-stone-900/80 border border-stone-800 shadow-lg">
        {/* Search */}
        <div className="relative flex items-center w-full sm:w-64">
          <Search className="absolute left-3 w-4 h-4 text-stone-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rulers on timeline..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        {/* Entity / Kingdom Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-stone-400" />
          <select
            value={selectedEntityId}
            onChange={(e) =>
              setSelectedEntityId(
                e.target.value === "all" ? "all" : Number(e.target.value)
              )
            }
            aria-label="Filter by political entity or kingdom"
            className="px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800 text-xs text-stone-200 focus:outline-none focus:border-amber-500/50"
          >
            <option value="all">All Kingdoms / Entities (16)</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>

        {/* Period Filter */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-stone-400" />
          <select
            value={selectedPeriodId}
            onChange={(e) =>
              setSelectedPeriodId(
                e.target.value === "all" ? "all" : Number(e.target.value)
              )
            }
            aria-label="Filter by historical era or period"
            className="px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800 text-xs text-stone-200 focus:outline-none focus:border-amber-500/50"
          >
            <option value="all">All Historical Eras (8)</option>
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Zoom Action Buttons */}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg bg-stone-950 border border-stone-800 text-stone-300 hover:text-amber-400 hover:border-amber-500/30 transition-colors"
            title="Zoom in (or mouse wheel)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg bg-stone-950 border border-stone-800 text-stone-300 hover:text-amber-400 hover:border-amber-500/30 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800 text-xs text-stone-300 hover:text-amber-400 hover:border-amber-500/30 transition-colors"
            title="Reset viewport to full span"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Period Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
        <span className="text-[10px] uppercase font-bold text-stone-400 shrink-0 mr-1 flex items-center gap-1">
          <Info className="w-3 h-3 text-amber-500" />
          Jump to Era:
        </span>
        {periods.map((period) => (
          <button
            key={period.id}
            onClick={() => {
              setSelectedPeriodId(period.id);
            }}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-stone-900 border border-stone-800 text-stone-300 hover:text-amber-300 hover:border-amber-500/40 shrink-0 transition-colors"
          >
            {period.name.replace(" Period", "")}
          </button>
        ))}
      </div>

      {/* SVG Canvas Container */}
      <div
        ref={containerRef}
        className="relative w-full rounded-xl border border-stone-800 bg-stone-950 shadow-2xl overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <svg ref={svgRef} className="w-full select-none" />

        {/* Tip overlay */}
        <div className="absolute bottom-3 left-4 text-[11px] text-stone-400/80 pointer-events-none bg-stone-950/80 px-2 py-1 rounded-md border border-stone-800/60">
          Tip: Drag horizontally to pan · Scroll wheel to zoom · Click any ruler to view chronicle details
        </div>
      </div>

      {/* Timeline Legend */}
      <TimelineLegend />

      {/* Detail Slideout */}
      <TimelineDetailModal
        reign={selectedReign}
        onClose={() => setSelectedReign(null)}
      />
    </div>
  );
}
