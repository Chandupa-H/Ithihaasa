"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Landmark,
  Crown,
  Scroll,
  Search,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useUIStore } from "@/hooks/useUIStore";
import { CANONICAL_HISTORICAL_PERIODS } from "@/lib/periods-data";
import { formatYear } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Timeline", href: "/", icon: Clock },
  { name: "Rulers", href: "/rulers", icon: Crown },
  { name: "Inscriptions", href: "/inscriptions", icon: Scroll },
  { name: "Kingdoms", href: "/political-entities", icon: Landmark },
];

export function Sidebar() {
  const pathname = usePathname();
  const {
    isSidebarCollapsed,
    toggleSidebar,
    referenceYear,
    timelineSearch,
    setTimelineSearch,
  } = useUIStore();

  const activePeriod = useMemo(() => {
    return (
      CANONICAL_HISTORICAL_PERIODS.find(
        (p) => referenceYear >= p.start_year && referenceYear <= p.end_year
      ) || CANONICAL_HISTORICAL_PERIODS[1]
    );
  }, [referenceYear]);

  return (
    <aside
      className={cn(
        "h-full flex flex-col bg-white border-r border-slate-200 shrink-0 transition-all duration-200",
        isSidebarCollapsed ? "w-16" : "w-60"
      )}
    >
      {/* Brand Header */}
      <div className="h-14 px-3.5 border-b border-slate-100 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-600 text-white font-serif font-bold text-base shrink-0">
            ඉ
          </div>
          {!isSidebarCollapsed && (
            <div className="truncate">
              <span className="font-serif text-base font-bold tracking-wide text-slate-900 block leading-none">
                ITIHAASA
              </span>
              <span className="text-[10px] text-slate-500">
                Sri Lankan History
              </span>
            </div>
          )}
        </Link>

        {!isSidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand Button when collapsed */}
      {isSidebarCollapsed && (
        <div className="p-2 flex justify-center border-b border-slate-100">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Simple Timeline Search (only when expanded and on timeline) */}
      {!isSidebarCollapsed && pathname === "/" && (
        <div className="p-3 border-b border-slate-100">
          <div className="relative flex items-center">
            <Search className="absolute left-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={timelineSearch}
              onChange={(e) => setTimelineSearch(e.target.value)}
              placeholder="Filter timeline..."
              className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
            />
            {timelineSearch && (
              <button
                onClick={() => setTimelineSearch("")}
                className="absolute right-2 text-slate-400 hover:text-slate-600"
                aria-label="Clear filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Clean Navigation */}
      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={isSidebarCollapsed ? item.name : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-amber-50 text-amber-900 font-semibold border border-amber-200/80"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent",
                isSidebarCollapsed && "justify-center px-2"
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 shrink-0",
                  isActive ? "text-amber-700" : "text-slate-400"
                )}
              />
              {!isSidebarCollapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Compact Current Era Indicator */}
      {!isSidebarCollapsed && pathname === "/" && (
        <div className="p-3 m-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Current Era
            </span>
            <span className="text-xs font-serif font-bold text-amber-800">
              {formatYear(referenceYear)}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-800 leading-snug">
            {activePeriod.name}
          </p>
          <p className="text-[11px] text-slate-500">
            {activePeriod.original_date_text}
          </p>
        </div>
      )}
    </aside>
  );
}
