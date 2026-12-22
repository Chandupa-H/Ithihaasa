"use client";

import React, { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { AIPanel } from "./AIPanel";
import { CenteredDetailModal } from "@/components/timeline/CenteredDetailModal";
import { useUIStore } from "@/hooks/useUIStore";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { isAIPanelOpen } = useUIStore();
  const [timelineData, setTimelineData] = useState<{
    entities: any[];
    reigns: any[];
  }>({
    entities: [],
    reigns: [],
  });

  useEffect(() => {
    fetch("/api/timeline")
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setTimelineData({
            entities: data.entities || [],
            reigns: data.reigns || [],
          });
        }
      })
      .catch((err) => console.error("Could not load timeline context:", err));
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Left Dynamic Historical Inspector Sidebar (Desktop) */}
      <div className="hidden lg:flex shrink-0 h-full">
        <Sidebar
          entities={timelineData.entities}
          reigns={timelineData.reigns}
        />
      </div>

      {/* Main Center Area (Unobstructed Top-to-Bottom Timeline) */}
      <div
        className={cn(
          "flex flex-col flex-1 h-full min-w-0 overflow-hidden transition-all duration-300",
          isAIPanelOpen ? "lg:mr-96" : "mr-0"
        )}
      >
        <main className="flex-1 overflow-y-auto min-w-0 bg-slate-50 p-3 sm:p-6 md:p-8">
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
