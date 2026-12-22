"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Clock, Crown, Scroll, Landmark } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { AIPanel } from "./AIPanel";
import { CenteredDetailModal } from "@/components/timeline/CenteredDetailModal";
import { useUIStore } from "@/hooks/useUIStore";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
}

const MOBILE_LINKS = [
  { name: "Timeline", href: "/", icon: Clock },
  { name: "Rulers", href: "/rulers", icon: Crown },
  { name: "Inscriptions", href: "/inscriptions", icon: Scroll },
  { name: "Kingdoms", href: "/political-entities", icon: Landmark },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { isAIPanelOpen, aiPanelWidth } = useUIStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isTimelineHome = pathname === "/";

  return (
    <div
      className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900"
      style={{ "--ai-panel-width": `${aiPanelWidth}px` } as React.CSSProperties}
    >
      {/* Desktop Sidebar */}
      <div className="hidden md:flex shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div
        className={cn(
          "flex flex-col flex-1 h-full min-w-0 overflow-hidden",
          isAIPanelOpen ? "lg:mr-[var(--ai-panel-width)]" : "mr-0"
        )}
      >
        {/* Mobile-only compact bar */}
        <div className="flex md:hidden items-center justify-between h-12 px-4 bg-white border-b border-slate-200 shrink-0">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-amber-600 text-white font-serif font-bold text-sm">
              ඉ
            </div>
            <span className="font-serif font-bold text-sm text-slate-900">
              ITIHAASA
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 space-y-1 shrink-0">
            {MOBILE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Icon className="w-4 h-4 text-amber-700" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        )}

        <main
          className={cn(
            "flex-1 min-w-0 bg-slate-50",
            isTimelineHome
              ? "overflow-hidden flex flex-col"
              : "overflow-y-auto p-4 sm:p-6 md:p-8"
          )}
        >
          {children}
        </main>
      </div>

      {/* Right AI Assistant Drawer */}
      <AIPanel />

      {/* Centered Modal with Glass Backdrop Effect */}
      <CenteredDetailModal />
    </div>
  );
}
