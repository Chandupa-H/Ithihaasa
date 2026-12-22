"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, X, Clock, Landmark, Crown, Scroll } from "lucide-react";
import { useUIStore } from "@/hooks/useUIStore";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { name: "Timeline", href: "/", icon: Clock },
  { name: "Inscriptions", href: "/inscriptions", icon: Scroll },
  { name: "Rulers", href: "/rulers", icon: Crown },
  { name: "Kingdoms", href: "/political-entities", icon: Landmark },
];

export function Header() {
  const { toggleAIPanel, isAIPanelOpen } = useUIStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 md:px-6 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Mobile Drawer Trigger & Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-600 text-white font-serif font-bold text-sm shadow-xs">
            ඉ
          </div>
          <span className="font-serif font-bold text-base tracking-wide text-slate-900 hidden sm:inline">
            ITIHAASA
          </span>
          <span className="text-xs text-slate-500 font-medium hidden md:inline border-l border-slate-200 pl-2.5">
            Sri Lankan Historical Exploration
          </span>
        </Link>
      </div>

      {/* Center Navigation Links */}
      <div className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 text-xs">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-slate-600 hover:text-slate-900 hover:bg-white transition-all"
            >
              <Icon className="w-3.5 h-3.5 text-amber-600" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Right AI Assistant Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleAIPanel}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200",
            isAIPanelOpen
              ? "bg-amber-100 text-amber-900 border-amber-300"
              : "bg-white text-slate-700 border-slate-200 hover:border-amber-400 hover:text-amber-800 shadow-xs"
          )}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>AI Assistant</span>
          <span className="text-[10px] px-1 py-0.2 rounded bg-amber-200 text-amber-900 uppercase">
            Beta
          </span>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-14 bg-white border-b border-slate-200 p-4 space-y-2 md:hidden z-40 shadow-xl animate-in slide-in-from-top-2">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-amber-700"
              >
                <Icon className="w-4 h-4 text-amber-600" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
