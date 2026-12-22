import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  ArrowLeft,
  Landmark,
  Clock,
  Crown,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { PoliticalEntity, RulerReign } from "@/types/database";
import { HistoricalDate } from "@/components/shared/HistoricalDate";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = createServerClient();
  const { data } = await supabase
    .from("political_entities")
    .select("name")
    .eq("id", id)
    .single();

  return {
    title: data ? `${data.name} | Itihaasa` : "Kingdom Profile | Itihaasa",
  };
}

export default async function PoliticalEntityDetailPage({ params }: PageProps) {
  const { id } = await params;
  const entityId = Number(id);
  if (isNaN(entityId)) notFound();

  const supabase = createServerClient();

  const { data: entity, error } = await supabase
    .from("political_entities")
    .select("*")
    .eq("id", entityId)
    .single();

  if (error || !entity) notFound();

  const { data: reigns } = await supabase
    .from("ruler_reigns")
    .select(`
      id,
      ruler_id,
      political_entity_id,
      start_year,
      end_year,
      date_precision,
      original_date_text,
      notes,
      ruler:rulers (
        id,
        name,
        alternative_names,
        description,
        capital,
        historical_status,
        uncertainty_notes,
        epigraphic_attestation
      )
    `)
    .eq("political_entity_id", entityId)
    .order("start_year", { ascending: true });

  const safeEntity = entity as PoliticalEntity;
  const safeReigns = (reigns || []) as unknown as RulerReign[];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/political-entities"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Kingdoms</span>
        </Link>
      </div>

      {/* Main Entity Card Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-700">
                  Sovereign Entity Profile
                </span>
                <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900">
                  {safeEntity.name}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                <HistoricalDate
                  startYear={safeEntity.start_year}
                  endYear={safeEntity.end_year}
                  originalText={safeEntity.original_date_text}
                />
              </div>

              <UncertaintyBadge precision={safeEntity.date_precision} />
            </div>

            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl pt-2">
              {safeEntity.description ||
                "A sovereign Sri Lankan territorial entity documented across primary historical chronicles and epigraphic remains."}
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>Locate on Timeline</span>
          </Link>
        </div>
      </div>

      {/* Associated Rulers Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-700" />
            <h2 className="font-serif text-xl font-bold text-slate-900">
              Documented Sovereigns ({safeReigns.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Chronological succession
          </span>
        </div>

        {safeReigns.length === 0 ? (
          <div className="p-8 rounded-xl border border-slate-200 bg-white text-center text-xs text-slate-500 shadow-2xs">
            No specific monarch reigns currently cataloged under this territorial realm.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeReigns.map((reign) => {
              const ruler = Array.isArray(reign.ruler) ? reign.ruler[0] : reign.ruler;
              return (
                <div
                  key={reign.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-amber-400 hover:shadow-md transition-all duration-200 group flex flex-col justify-between shadow-2xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                          {ruler?.name || "Ruler"}
                        </h3>
                        {ruler?.alternative_names && ruler.alternative_names.length > 0 && (
                          <p className="text-[11px] text-slate-500 italic">
                            {ruler.alternative_names.join(", ")}
                          </p>
                        )}
                      </div>
                      <UncertaintyBadge precision={reign.date_precision} showIcon={false} />
                    </div>

                    <div className="text-xs text-slate-700 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200 inline-block font-semibold">
                      <HistoricalDate
                        startYear={reign.start_year}
                        endYear={reign.end_year}
                        originalText={reign.original_date_text}
                      />
                    </div>

                    {ruler?.description && (
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {ruler.description}
                      </p>
                    )}
                  </div>

                  {ruler && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
                      <Link
                        href={`/rulers/${ruler.id}`}
                        className="inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-900 font-semibold"
                      >
                        <span>Full Biography</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
