import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { Scroll, Image as ImageIcon, MapPin, ArrowRight, BookOpen } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchBar } from "@/components/shared/SearchBar";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Ancient Inscriptions Explorer | Itihaasa",
  description:
    "Explore 1,534 ancient Sri Lankan rock inscriptions, cave donor records, and pillar edicts in Early Brahmi, Sinhala Prakrit, and Sanskrit.",
};

const PAGE_SIZE = 24;

interface PageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    language?: string;
    script?: string;
  }>;
}

export default async function InscriptionsPage({ searchParams }: PageProps) {
  const { q, page, script } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const offset = (currentPage - 1) * PAGE_SIZE;

  const supabase = createServerClient();

  // Query inscriptions with count
  let query = supabase
    .from("inscriptions")
    .select(
      `
      id,
      url_id,
      inscription_number,
      source_url,
      publication,
      site,
      period_text,
      language,
      script,
      transliteration,
      translation,
      created_at,
      images:inscription_images(id, image_url, image_type)
    `,
      { count: "exact" }
    );

  if (q && q.trim().length > 0) {
    query = query.or(
      `site.ilike.%${q.trim()}%,transliteration.ilike.%${q.trim()}%,translation.ilike.%${q.trim()}%,publication.ilike.%${q.trim()}%`
    );
  }

  if (script && script !== "all") {
    query = query.eq("script", script);
  }

  query = query.order("id", { ascending: true }).range(offset, offset + PAGE_SIZE - 1);

  const { data: inscriptions, count } = await query;
  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Epigraphic Corpus of Sri Lanka"
        subtitle="Cataloging 1,534 rock inscriptions, cave donative texts, and slab charters. Preserving Early Brahmi scripts, Sinhala Prakrit transliterations, and archival stone estampage rubbings."
        badge="Epigraphic Archive • 1,534 Inscriptions"
      >
        <SearchBar placeholder="Search by site (e.g. Mihintale), text, or translation..." />
      </PageHeader>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
          Script Filter:
        </span>
        <Link
          href="/inscriptions"
          className={`px-3 py-1 rounded-full border transition-colors ${
            !script || script === "all"
              ? "bg-amber-100 border-amber-300 text-amber-900 font-semibold"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          All Scripts
        </Link>
        <Link
          href="/inscriptions?script=Early Brahmi"
          className={`px-3 py-1 rounded-full border transition-colors ${
            script === "Early Brahmi"
              ? "bg-amber-100 border-amber-300 text-amber-900 font-semibold"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          Early Brahmi
        </Link>
        <Link
          href="/inscriptions?script=Later Brahmi"
          className={`px-3 py-1 rounded-full border transition-colors ${
            script === "Later Brahmi"
              ? "bg-amber-100 border-amber-300 text-amber-900 font-semibold"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          Later Brahmi
        </Link>
      </div>

      {/* Inscriptions Grid */}
      {(!inscriptions || inscriptions.length === 0) ? (
        <EmptyState
          title="No inscriptions found"
          description={
            q ? `No epigraphic record matching "${q}". Try clearing filters.` : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {inscriptions.map((insc) => {
            const hasImages = insc.images && insc.images.length > 0;
            return (
              <div
                key={insc.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 hover:border-amber-400 hover:shadow-lg transition-all duration-200 group shadow-xs"
              >
                <div className="space-y-3">
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                        <Scroll className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          Inscription #{insc.inscription_number ?? insc.id}
                        </span>
                        <h3 className="font-serif text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{insc.site || "Archaeological Site"}</span>
                        </h3>
                      </div>
                    </div>

                    {hasImages && (
                      <span
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-200"
                        title="Archival Estampage Rubbing Available"
                      >
                        <ImageIcon className="w-3 h-3 text-amber-700" />
                        <span>Rubbing</span>
                      </span>
                    )}
                  </div>

                  {/* Stone Inscription Image Thumbnail */}
                  {hasImages && (
                    <div className="w-full h-40 rounded-lg overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center p-1">
                      <img
                        src={insc.images[0].image_url}
                        alt={`Stone rubbing for inscription at ${insc.site}`}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                  )}

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap gap-1">
                    {insc.language && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                        {insc.language}
                      </span>
                    )}
                    {insc.script && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200/60">
                        {insc.script}
                      </span>
                    )}
                    {insc.period_text && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-50 text-slate-500">
                        {insc.period_text}
                      </span>
                    )}
                  </div>

                  {/* Transliteration / Translation Snippet */}
                  {insc.translation && (
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                      <p className="text-xs text-slate-700 leading-relaxed line-clamp-3 italic">
                        &ldquo;{insc.translation}&rdquo;
                      </p>
                    </div>
                  )}

                  {/* Publication Source */}
                  {insc.publication && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                      <BookOpen className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{insc.publication}</span>
                    </div>
                  )}
                </div>

                {/* Footer link */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">
                    ID: {insc.url_id}
                  </span>

                  <Link
                    href={`/inscriptions/${insc.url_id}`}
                    className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 font-semibold group-hover:translate-x-0.5 transition-all"
                  >
                    <span>Read Inscription</span>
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
