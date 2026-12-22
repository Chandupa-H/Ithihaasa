import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  ArrowLeft,
  Crown,
  Landmark,
  Calendar,
  Scroll,
  AlertTriangle,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { Ruler, RulerReign } from "@/types/database";
import { HistoricalDate } from "@/components/shared/HistoricalDate";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = createServerClient();
  const { data } = await supabase
    .from("rulers")
    .select("name")
    .eq("id", id)
    .single();

  return {
    title: data ? `${data.name} | Itihaasa Ruler Dossier` : "Ruler Profile | Itihaasa",
  };
}

export default async function RulerDetailPage({ params }: PageProps) {
  const { id } = await params;
  const rulerId = Number(id);
  if (isNaN(rulerId)) notFound();

  const supabase = createServerClient();

  const { data: ruler, error } = await supabase
    .from("rulers")
    .select("*")
    .eq("id", rulerId)
    .single();

  if (error || !ruler) notFound();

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
      political_entity:political_entities (
        id,
        name,
        description,
        start_year,
        end_year
      )
    `)
    .eq("ruler_id", rulerId);

  const safeRuler = ruler as Ruler;
  const safeReigns = (reigns || []) as unknown as RulerReign[];

  const scholarly = safeRuler.chronologies?.scholarly || [];
  const traditional = safeRuler.chronologies?.traditional;
  const sources = safeRuler.sources || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/rulers"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Rulers</span>
        </Link>
      </div>

      {/* Hero Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-amber-700">
                    Sovereign Monarch • Record #{safeRuler.id}
                  </span>
                  {safeRuler.needs_verification ? (
                    <span className="flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      <HelpCircle className="w-2.5 h-2.5" />
                      <span>Needs Verification</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>Attested</span>
                    </span>
                  )}
                </div>
                <h1 className="font-serif text-3xl font-bold text-slate-900">
                  {safeRuler.name}
                </h1>
              </div>
            </div>

            {safeRuler.alternative_names && safeRuler.alternative_names.length > 0 && (
              <p className="text-xs text-slate-500 italic">
                Alternative Epithets:{" "}
                <span className="text-slate-700 font-medium">
                  {safeRuler.alternative_names.join(" • ")}
                </span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
                <Calendar className="w-3.5 h-3.5 text-amber-700" />
                <HistoricalDate
                  startYear={safeRuler.birth_year}
                  endYear={safeRuler.death_year}
                  originalText={safeRuler.original_date_text}
                />
              </div>

              <UncertaintyBadge precision={safeRuler.date_precision} />

              {safeRuler.capital && (
                <div className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                  <Landmark className="w-3.5 h-3.5 text-slate-500" />
                  <span>Capital: {safeRuler.capital}</span>
                </div>
              )}
            </div>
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

      {/* Main Narrative Biography */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
        <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span>Chronicle Narrative & Biography</span>
        </h2>
        <p className="text-xs md:text-sm text-slate-700 leading-relaxed text-justify bg-slate-50 p-4 rounded-xl border border-slate-200/80">
          {safeRuler.description ||
            "Historical monarch of Sri Lanka recorded in royal dynastic lists and monastic chronicles."}
        </p>
      </div>

      {/* Documented Reign Periods */}
      {safeReigns.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-4 h-4 text-amber-700" />
            <span>Documented Reign Records ({safeReigns.length})</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeReigns.map((reign) => {
              const entity = Array.isArray(reign.political_entity)
                ? reign.political_entity[0]
                : reign.political_entity;
              return (
                <div
                  key={reign.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-amber-800 font-bold">
                      {entity?.name || "Territorial Kingdom"}
                    </span>
                    <UncertaintyBadge precision={reign.date_precision} showIcon={false} />
                  </div>

                  <div className="text-sm font-semibold text-slate-900">
                    <HistoricalDate
                      startYear={reign.start_year}
                      endYear={reign.end_year}
                      originalText={reign.original_date_text}
                    />
                  </div>

                  {reign.notes && (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {reign.notes}
                    </p>
                  )}

                  {entity && (
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-end">
                      <Link
                        href={`/political-entities/${entity.id}`}
                        className="text-xs text-amber-700 font-semibold hover:underline flex items-center gap-1"
                      >
                        <span>Explore {entity.name}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chronological Systems: Scholarly vs Traditional */}
      {(traditional || scholarly.length > 0) && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-700" />
            <span>Chronological Reckonings & Scholarly Adjustments</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {traditional && (
              <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-purple-800">
                  Traditional Chronicle Reckoning
                </span>
                <p className="font-serif text-base font-bold text-purple-900">
                  {traditional.display}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {traditional.basis}
                </p>
              </div>
            )}

            {scholarly.map((s, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-sky-200 bg-sky-50/50 space-y-2"
              >
                <span className="text-[10px] uppercase font-bold tracking-wider text-sky-800">
                  Critical Scholarly Reckoning (Geiger)
                </span>
                <p className="font-serif text-base font-bold text-sky-900">
                  {s.display}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {s.basis}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Epigraphic Attestation & Uncertainty */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
            <Scroll className="w-4 h-4 text-amber-700" />
            <span>Epigraphic Attestation</span>
          </h3>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-xs text-slate-500">Attestation Status:</span>
            <p className="text-sm font-semibold text-slate-900 capitalize">
              {safeRuler.epigraphic_attestation
                ? safeRuler.epigraphic_attestation.replace(/_/g, " ")
                : "Not checked / No extant record"}
            </p>
          </div>
          {safeRuler.epigraphic_note && (
            <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-lg border border-slate-200">
              {safeRuler.epigraphic_note}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>Chronological Debates</span>
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed bg-amber-50/50 p-3.5 rounded-lg border border-amber-200/60 text-justify">
            {safeRuler.uncertainty_notes ||
              "Standard chronicle succession; no major disputed chronology flagged in current dataset."}
          </p>
        </div>
      </div>

      {/* Primary Historical Sources & Bibliography */}
      {sources.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-700" />
            <span>Primary Sources & Scholarly Bibliography ({sources.length})</span>
          </h2>

          <div className="space-y-2.5">
            {sources.map((source, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-4 p-3.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:shadow-xs transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {source.title}
                    </span>
                    {source.publication_year && (
                      <span className="text-[10px] text-slate-500">
                        ({source.publication_year})
                      </span>
                    )}
                  </div>
                  {source.author && (
                    <p className="text-xs text-slate-600">
                      Editor/Translator: {source.author}
                    </p>
                  )}
                </div>

                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-white hover:bg-amber-100 hover:text-amber-900 text-slate-500 border border-slate-200 transition-colors shrink-0"
                    title="Open Primary Source Archive"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
