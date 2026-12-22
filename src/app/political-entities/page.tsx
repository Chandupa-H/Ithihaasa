import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Landmark, ArrowRight, Clock, Users } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchBar } from "@/components/shared/SearchBar";
import { HistoricalDate } from "@/components/shared/HistoricalDate";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Kingdoms & Political Entities | Itihaasa",
  description:
    "Explore the 16 historical kingdoms, principalities, and sovereign territorial entities of Sri Lanka.",
};

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function PoliticalEntitiesPage({ searchParams }: PageProps) {
  const { q } = await searchParams;
  const supabase = createServerClient();

  let query = supabase
    .from("political_entities")
    .select("*")
    .order("start_year", { ascending: true });

  if (q && q.trim().length > 0) {
    query = query.ilike("name", `%${q.trim()}%`);
  }

  const { data: entities } = await query;

  const { data: reigns } = await supabase
    .from("ruler_reigns")
    .select("political_entity_id");

  const rulerCountMap: Record<number, number> = {};
  if (reigns) {
    reigns.forEach((r) => {
      if (r.political_entity_id) {
        rulerCountMap[r.political_entity_id] =
          (rulerCountMap[r.political_entity_id] || 0) + 1;
      }
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Kingdoms & Sovereign Entities"
        subtitle="Sri Lankan history is marked by shifting capitals, regional sovereign principalities (such as Ruhuna and Maya Rata), and centralized kingdoms. Browse all 16 documented entities below."
        badge="Political Geography"
      >
        <SearchBar placeholder="Search kingdoms (e.g., Kotte, Anuradhapura, Ruhuna)..." />
      </PageHeader>

      {(!entities || entities.length === 0) ? (
        <EmptyState
          title="No political entities found"
          description={
            q ? `No kingdom found matching "${q}". Try clearing your search.` : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {entities.map((entity) => {
            const rulerCount = rulerCountMap[entity.id] || 0;
            return (
              <div
                key={entity.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 hover:border-amber-400 hover:shadow-lg transition-all duration-200 group shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                          {entity.name}
                        </h3>
                      </div>
                    </div>
                    <UncertaintyBadge precision={entity.date_precision} showIcon={false} />
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <HistoricalDate
                      startYear={entity.start_year}
                      endYear={entity.end_year}
                      originalText={entity.original_date_text}
                      className="text-slate-800 font-semibold"
                    />
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {entity.description ||
                      "Historical Sri Lankan political entity and administrative realm documented in ancient chronicles and epigraphic records."}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Users className="w-3.5 h-3.5 text-amber-700" />
                    <span>{rulerCount} associated {rulerCount === 1 ? "ruler" : "rulers"}</span>
                  </div>

                  <Link
                    href={`/political-entities/${entity.id}`}
                    className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 font-semibold group-hover:translate-x-0.5 transition-all"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
