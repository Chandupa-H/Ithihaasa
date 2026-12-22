"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Landmark,
  Crown,
  Compass,
  ChevronRight,
  Info,
  Search,
  Sparkles,
} from "lucide-react";
import { useUIStore } from "@/hooks/useUIStore";
import { CANONICAL_HISTORICAL_PERIODS } from "@/lib/periods-data";
import { formatYear } from "@/lib/date-utils";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";

interface SidebarProps {
  entities?: Array<{
    id: number;
    name: string;
    start_year: number | null;
    end_year: number | null;
    description: string | null;
  }>;
  reigns?: Array<{
    id: number;
    start_year: number | null;
    end_year: number | null;
    date_precision: string | null;
    ruler?: {
      id: number;
      name: string;
      capital: string | null;
      historical_status: string | null;
      epigraphic_attestation: string | null;
      description: string | null;
    };
    political_entity?: {
      id: number;
      name: string;
    };
  }>;
}

export function Sidebar({ entities = [], reigns = [] }: SidebarProps) {
  const pathname = usePathname();
  const { referenceYear, setReferenceYear, openModal } = useUIStore();
  const [sidebarSearch, setSidebarSearch] = useState("");

  // Find exact period matching the current reference year
  const activePeriod = useMemo(() => {
    return (
      CANONICAL_HISTORICAL_PERIODS.find(
        (p) => referenceYear >= p.start_year && referenceYear <= p.end_year
      ) || CANONICAL_HISTORICAL_PERIODS[1]
    );
  }, [referenceYear]);

  // Find kingdoms active at this reference point
  const activeEntities = useMemo(() => {
    return entities.filter((e) => {
      if (e.start_year === null || e.end_year === null) return false;
      return referenceYear >= e.start_year && referenceYear <= e.end_year;
    });
  }, [entities, referenceYear]);

  // Find rulers reigning at or nearest to this reference point
  const activeReigns = useMemo(() => {
    let list = reigns;
    if (sidebarSearch.trim().length > 0) {
      const q = sidebarSearch.toLowerCase();
      list = list.filter(
        (r) =>
          r.ruler?.name.toLowerCase().includes(q) ||
          r.political_entity?.name.toLowerCase().includes(q)
      );
      return list.slice(0, 6);
    }

    const directMatches = list.filter((r) => {
      if (r.start_year === null || r.end_year === null) return false;
      return referenceYear >= r.start_year && referenceYear <= r.end_year;
    });

    if (directMatches.length > 0) return directMatches.slice(0, 4);

    const sorted = [...list].sort((a, b) => {
      const distA = Math.abs((a.start_year ?? 0) - referenceYear);
      const distB = Math.abs((b.start_year ?? 0) - referenceYear);
      return distA - distB;
    });
    return sorted.slice(0, 3);
  }, [reigns, referenceYear, sidebarSearch]);

  return (
    <aside className="w-80 h-full flex flex-col bg-white border-r border-slate-200 shrink-0 overflow-hidden shadow-xs">
      {/* Brand Header & Compact Nav */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center justify-between mb-2.5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-600 text-white font-serif font-bold text-base shadow-xs">
              ඉ
            </div>
            <div>
              <span className="font-serif text-base font-bold tracking-wide text-slate-900 block leading-none">
                ITIHAASA
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                Sri Lankan Historical Archive
              </span>
            </div>
          </Link>
        </div>

        {/* Minimal clean navigation pills */}
        <div className="flex items-center gap-1 text-xs">
          <Link
            href="/"
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              pathname === "/"
                ? "bg-amber-100 text-amber-900 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            Timeline
          </Link>
          <Link
            href="/inscriptions"
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              pathname.startsWith("/inscriptions")
                ? "bg-amber-100 text-amber-900 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            Inscriptions
          </Link>
          <Link
            href="/rulers"
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              pathname.startsWith("/rulers")
                ? "bg-amber-100 text-amber-900 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            Rulers
          </Link>
          <Link
            href="/political-entities"
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              pathname.startsWith("/political-entities")
                ? "bg-amber-100 text-amber-900 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            Kingdoms
          </Link>
        </div>
      </div>

      {/* Sidebar Search Bar (Keeps the middle timeline clean!) */}
      <div className="p-3 border-b border-slate-100 bg-white">
        <div className="relative flex items-center">
          <Search className="absolute left-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Search rulers or kingdoms..."
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Dynamic Reference Point Header */}
      <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-amber-700" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
            Timeline Reference
          </span>
        </div>
        <div className="px-2.5 py-0.5 rounded-full bg-amber-600 text-white font-serif font-bold text-xs tracking-wide shadow-2xs">
          {formatYear(referenceYear)}
        </div>
      </div>

      {/* Dynamic Context Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Exact Period Card */}
        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Active Historical Epoch
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Era 0{activePeriod.id}
            </span>
          </div>

          <h3 className="font-serif text-sm font-bold text-slate-900">
            {activePeriod.name}
          </h3>

          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{activePeriod.original_date_text}</span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed text-justify pt-1 border-t border-slate-200/60">
            {activePeriod.description}
          </p>
        </div>

        {/* Contemporary Sovereigns / Rulers at Reference Point */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <span>Contemporary Rulers</span>
            </span>
            <span className="text-[10px] text-slate-400">
              {activeReigns.length} recorded
            </span>
          </div>

          {activeReigns.length === 0 ? (
            <p className="text-xs text-slate-400 italic p-3 rounded-lg bg-slate-50 border border-slate-200">
              No matching monarch recorded at this astronomical year.
            </p>
          ) : (
            <div className="space-y-2">
              {activeReigns.map((reign) => {
                const ruler = reign.ruler;
                return (
                  <div
                    key={reign.id}
                    onClick={() => openModal("ruler", reign)}
                    className="p-3 rounded-xl border border-slate-200 hover:border-amber-400 bg-white hover:bg-amber-50/40 transition-all cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h4 className="font-serif text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                        {ruler?.name || "Sovereign Monarch"}
                      </h4>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>

                    <div className="text-[11px] text-slate-500 mb-1.5">
                      Reign: {formatYear(reign.start_year)} – {formatYear(reign.end_year)}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {reign.political_entity && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                          {reign.political_entity.name}
                        </span>
                      )}
                      <UncertaintyBadge precision={reign.date_precision} showIcon={false} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Kingdoms / Political Entities at Reference Point */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 text-amber-600" />
            <span>Active Sovereign Kingdoms</span>
          </span>

          {activeEntities.length === 0 ? (
            <p className="text-xs text-slate-400 italic p-3 rounded-lg bg-slate-50 border border-slate-200">
              Territorial entity transitions under historical consolidation.
            </p>
          ) : (
            <div className="space-y-1.5">
              {activeEntities.map((ent) => (
                <div
                  key={ent.id}
                  onClick={() => openModal("entity", ent)}
                  className="p-2.5 rounded-lg border border-slate-200 bg-white hover:border-amber-400 hover:bg-amber-50/30 transition-all cursor-pointer group flex items-center justify-between text-xs shadow-2xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 group-hover:text-amber-800 block text-xs">
                      {ent.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatYear(ent.start_year)} – {formatYear(ent.end_year)}
                    </span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Era Jump Selector */}
        <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Jump to Canonical Epoch
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {CANONICAL_HISTORICAL_PERIODS.map((period) => (
              <button
                key={period.id}
                onClick={() => {
                  setReferenceYear(period.start_year);
                  const el = document.getElementById(`epoch-${period.id}`);
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={`p-2 rounded-lg text-left text-[11px] font-medium border transition-colors ${
                  activePeriod.id === period.id
                    ? "bg-amber-100/80 border-amber-300 text-amber-900 font-semibold"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="truncate font-semibold">{period.name.replace(" Period", "")}</div>
                <div className="text-[9px] text-slate-400 truncate">{period.original_date_text}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Click any card to open glass popup</span>
        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
      </div>
    </aside>
  );
}
