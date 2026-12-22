import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Crown, Landmark, ArrowRight, Scroll } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchBar } from "@/components/shared/SearchBar";
import { HistoricalDate } from "@/components/shared/HistoricalDate";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Sovereign Rulers of Sri Lanka | Itihaasa",
  description:
    "Explore the 222 documented monarchs, kings, and queens of Sri Lanka from Prince Vijaya to Sri Vikrama Rajasinha.",
};

const PAGE_SIZE = 24;

interface PageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    status?: string;
  }>;
}

export default async function RulersPage({ searchParams }: PageProps) {
  const { q, page, status } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const offset = (currentPage - 1) * PAGE_SIZE;

  const supabase = createServerClient();

  let query = supabase
    .from("rulers")
    .select("*", { count: "exact" });

  if (q && q.trim().length > 0) {
    query = query.or(
      `name.ilike.%${q.trim()}%,political_entity_context.ilike.%${q.trim()}%,capital.ilike.%${q.trim()}%`
    );
  }

  if (status && status !== "all") {
    query = query.eq("historical_status", status);
  }

  query = query.order("id", { ascending: true }).range(offset, offset + PAGE_SIZE - 1);

  const { data: rulers, count } = await query;
  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Chronicle of Sovereign Rulers"
        subtitle="Cataloging 222 monarchs across Sri Lanka's classical chronicles (Mahavamsa, Culavamsa, Rajavaliya) and epigraphic rock inscriptions. Discover disputed reigns and epigraphically attested kings."
        badge="Monarchical Archive"
      >
        <SearchBar placeholder="Search rulers (e.g., Dutugamunu, Parakramabahu, Anula)..." />
      </PageHeader>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-500 font-medium shrink-0 uppercase tracking-wider text-[10px]">
          Status Filter:
        </span>
        <Link
          href="/rulers"
          className={`px-3 py-1 rounded-full border transition-colors ${
            !status || status === "all"
              ? "bg-amber-100 border-amber-300 text-amber-900 font-semibold"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          All (222)
        </Link>
        <Link
          href="/rulers?status=historical"
          className={`px-3 py-1 rounded-full border transition-colors ${
            status === "historical"
              ? "bg-amber-100 border-amber-300 text-amber-900 font-semibold"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          Historical / Attested
        </Link>
        <Link
          href="/rulers?status=traditional"
          className={`px-3 py-1 rounded-full border transition-colors ${
            status === "traditional"
              ? "bg-amber-100 border-amber-300 text-amber-900 font-semibold"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          Traditional Chronicle
        </Link>
      </div>

      {/* Rulers Grid */}
      {(!rulers || rulers.length === 0) ? (
        <EmptyState
          title="No rulers found"
          description={
            q ? `No monarch found matching "${q}". Try clearing search or filters.` : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rulers.map((ruler) => {
            return (
              <div
                key={ruler.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 hover:border-amber-400 hover:shadow-lg transition-all duration-200 group shadow-xs"
              >
                <div className="space-y-3">
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                        <Crown className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                          {ruler.name}
                        </h3>
                        {ruler.alternative_names && ruler.alternative_names.length > 0 && (
                          <p className="text-[11px] text-slate-500 italic truncate max-w-[180px]">
                            {ruler.alternative_names[0]}
                          </p>
                        )}
                      </div>
                    </div>
                    <UncertaintyBadge precision={ruler.date_precision} showIcon={false} />
                  </div>

                  {/* Reign Dates */}
                  <div className="text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
                    <div className="text-slate-800 font-semibold">
                      <HistoricalDate
                        startYear={ruler.birth_year}
                        endYear={ruler.death_year}
                        originalText={ruler.original_date_text}
                      />
                    </div>
                    {ruler.capital && (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Landmark className="w-3 h-3 text-slate-400" />
                        <span>Capital: {ruler.capital}</span>
                      </div>
                    )}
                  </div>

                  {/* Description preview */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {ruler.description || "Monarch documented in ancient chronicles."}
                  </p>

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {ruler.historical_status && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 uppercase">
                        {ruler.historical_status}
                      </span>
                    )}
                    {ruler.epigraphic_attestation && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 border border-emerald-200 text-emerald-800">
                        <Scroll className="w-2.5 h-2.5" />
                        <span>Epigraphy: {ruler.epigraphic_attestation.replace(/_/g, " ")}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer link */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    ID #{ruler.id}
                  </span>

                  <Link
                    href={`/rulers/${ruler.id}`}
                    className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 font-semibold group-hover:translate-x-0.5 transition-all"
                  >
                    <span>View Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
