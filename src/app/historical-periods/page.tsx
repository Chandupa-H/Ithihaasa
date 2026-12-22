import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Clock, ArrowRight, Calendar } from "lucide-react";
import { getHistoricalPeriods } from "@/lib/periods-data";
import { createServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { HistoricalDate } from "@/components/shared/HistoricalDate";

export const metadata: Metadata = {
  title: "Historical Periods of Sri Lanka | Itihaasa",
  description:
    "Explore the 8 canonical historical epochs of Sri Lanka, spanning from prehistoric proto-history to the Kandyan Convention of 1815.",
};

export default async function HistoricalPeriodsPage() {
  const periods = await getHistoricalPeriods();
  const supabase = createServerClient();

  const { data: entities } = await supabase
    .from("political_entities")
    .select("id, name, start_year, end_year");

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Eight Canonical Historical Epochs"
        subtitle="Sri Lankan history is divided into eight primary chronological periods reflecting major cultural transformations, shifts of sovereign capitals, and foreign encounters."
        badge="Chronological Framework"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-semibold uppercase tracking-wider transition-colors"
        >
          <Calendar className="w-4 h-4" />
          <span>Inspect on Timeline</span>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {periods.map((period, idx) => {
          const overlappingEntities = (entities || []).filter((e) => {
            if (e.start_year === null || e.end_year === null) return false;
            return e.end_year >= period.start_year && e.start_year <= period.end_year;
          });

          return (
            <div
              key={period.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-6 hover:border-amber-400 hover:shadow-lg transition-all duration-200 group shadow-xs"
            >
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-100 text-amber-900 font-serif font-bold text-xs">
                    0{idx + 1}
                  </span>
                  <h2 className="font-serif text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                    {period.name}
                  </h2>
                </div>

                <div className="inline-flex items-center gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                  <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <HistoricalDate
                    startYear={period.start_year}
                    endYear={period.end_year}
                    originalText={period.original_date_text}
                    className="font-bold text-slate-900"
                  />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed text-justify">
                  {period.description}
                </p>

                {overlappingEntities.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">
                      Contemporary Realms:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {overlappingEntities.map((e) => (
                        <Link
                          key={e.id}
                          href={`/political-entities/${e.id}`}
                          className="px-2 py-0.5 rounded text-[11px] bg-slate-100 border border-slate-200 text-slate-700 hover:text-amber-800 hover:border-amber-300 transition-colors"
                        >
                          {e.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">
                  Span: {period.end_year - period.start_year} years
                </span>

                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 font-semibold group-hover:translate-x-0.5 transition-all"
                >
                  <span>Open in Timeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
