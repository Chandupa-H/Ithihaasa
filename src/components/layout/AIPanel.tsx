"use client";

import React from "react";
import {
  Sparkles,
  X,
  Bot,
  Brain,
  Search,
  Network,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { useUIStore } from "@/hooks/useUIStore";
import { cn } from "@/lib/utils";

export function AIPanel() {
  const { isAIPanelOpen, toggleAIPanel, setAIPanelOpen } = useUIStore();

  return (
    <>
      {/* Floating Toggle Button when closed */}
      {!isAIPanelOpen && (
        <button
          onClick={toggleAIPanel}
          title="Open AI Research Assistant"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 group"
        >
          <Sparkles className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" />
          <span className="uppercase tracking-wider font-bold">AI Assistant</span>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
        </button>
      )}

      {/* Backdrop for mobile */}
      {isAIPanelOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setAIPanelOpen(false)}
        />
      )}

      {/* Right Drawer / Panel */}
      <aside
        className={cn(
          "fixed top-0 right-0 bottom-0 z-40 flex flex-col bg-white border-l border-slate-200 transition-all duration-300 ease-in-out shadow-2xl",
          isAIPanelOpen
            ? "w-full sm:w-96 translate-x-0"
            : "w-0 translate-x-full pointer-events-none border-transparent"
        )}
      >
        {isAIPanelOpen && (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 h-14 border-b border-slate-200 bg-slate-50/80 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-800">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold tracking-wide text-slate-900">
                    AI Research Assistant
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                      Under Development
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setAIPanelOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close AI Panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
              {/* Construction Illustration Card */}
              <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/70 to-white p-5 text-center shadow-xs">
                <div className="relative mx-auto w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center mb-3 text-amber-800 shadow-inner">
                  <Brain className="w-7 h-7" />
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-semibold mb-3">
                  <Clock className="w-3 h-3" />
                  <span>Phase 2 Initiative • Under Construction</span>
                </div>

                <h4 className="font-serif text-base font-semibold text-slate-900 mb-2">
                  Historical Intelligence Engine
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed text-justify">
                  Our AI-powered historical research assistant is currently under development.
                  Soon, you&apos;ll be able to explore Sri Lankan history, ask historical questions and discover connections between inscriptions, rulers and historical events.
                </p>
              </div>

              {/* Planned Capabilities */}
              <div className="space-y-3">
                <h5 className="text-[11px] uppercase tracking-wider font-bold text-slate-600 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Planned Capabilities</span>
                </h5>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                    <Search className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h6 className="text-xs font-semibold text-slate-800">
                        Epigraphic Cross-Referencing
                      </h6>
                      <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                        Ask questions across all 1,534 inscriptions in Sinhala Prakrit, Early Brahmi, and Tamil.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                    <Network className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h6 className="text-xs font-semibold text-slate-800">
                        Lineage & Succession Graph
                      </h6>
                      <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                        Trace disputed chronologies and chronicle discrepancies across ancient royal lines.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h6 className="text-xs font-semibold text-slate-800">
                        Primary Source Grounding
                      </h6>
                      <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                        Every answer cited directly to primary chronicles and Epigraphia Zeylanica publications.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Note */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  pgvector extension is enabled in Supabase for vector embeddings.
                  Real LLM inference will connect in the next phase.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3.5 border-t border-slate-200 bg-slate-50 text-center text-[11px] text-slate-500">
              Archival Mode: AI Chat Disabled
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
