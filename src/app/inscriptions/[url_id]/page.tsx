import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  ArrowLeft,
  Scroll,
  MapPin,
  ExternalLink,
  BookOpen,
  ImageIcon,
} from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { Inscription, InscriptionImage } from "@/types/database";

interface PageProps {
  params: Promise<{ url_id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { url_id } = await params;
  const supabase = createServerClient();
  const { data } = await supabase
    .from("inscriptions")
    .select("site, inscription_number")
    .eq("url_id", url_id)
    .single();

  return {
    title: data
      ? `Inscription #${data.inscription_number ?? url_id} (${data.site}) | Itihaasa`
      : "Inscription Record | Itihaasa",
  };
}

export default async function InscriptionDetailPage({ params }: PageProps) {
  const { url_id } = await params;
  const urlIdNum = Number(url_id);
  if (isNaN(urlIdNum)) notFound();

  const supabase = createServerClient();

  const { data: inscription, error } = await supabase
    .from("inscriptions")
    .select(`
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
      updated_at
    `)
    .eq("url_id", urlIdNum)
    .single();

  if (error || !inscription) notFound();

  const { data: images } = await supabase
    .from("inscription_images")
    .select("*")
    .eq("inscription_id", inscription.id);

  const safeInsc = inscription as Inscription;
  const safeImages = (images || []) as InscriptionImage[];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/inscriptions"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Inscriptions</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
                <Scroll className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-700">
                  Epigraphic Stone Record • ID #{safeInsc.url_id}
                </span>
                <h1 className="font-serif text-3xl font-bold text-slate-900">
                  Inscription #{safeInsc.inscription_number ?? safeInsc.id}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
              <MapPin className="w-4 h-4 text-amber-700" />
              <span>Site Findspot: {safeInsc.site || "Archaeological Site"}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {safeInsc.language && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                  Language: {safeInsc.language}
                </span>
              )}
              {safeInsc.script && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                  Script: {safeInsc.script}
                </span>
              )}
              {safeInsc.period_text && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                  Period: {safeInsc.period_text}
                </span>
              )}
            </div>
          </div>

          {safeInsc.source_url && (
            <a
              href={safeInsc.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 border border-amber-300"
            >
              <span>View Source Database</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Stone Inscription Images / Estampage Rubbings */}
      {safeImages.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-700" />
            <h2 className="font-serif text-lg font-bold text-slate-900">
              Stone Estampage Rubbing & Photographs ({safeImages.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {safeImages.map((img) => (
              <div
                key={img.id}
                className="group rounded-xl border border-slate-200 bg-slate-950 overflow-hidden shadow-sm"
              >
                <div className="relative aspect-16/9 w-full bg-slate-950">
                  <Image
                    src={img.image_url}
                    alt={`Stone inscription rubbing for ${safeInsc.site}`}
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                </div>
                <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600 capitalize">
                    {img.image_type || "Estampage impression"}
                  </span>
                  <a
                    href={img.image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>Full Resolution</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Epigraphic Texts: Transliteration & Translation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Roman Transliteration */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
              <Scroll className="w-4 h-4 text-amber-700" />
              <span>Roman Transliteration</span>
            </h2>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">
              {safeInsc.script || "Early Brahmi"}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs md:text-sm text-slate-900 leading-relaxed whitespace-pre-wrap select-all">
            {safeInsc.transliteration || "Transliteration text not available in record."}
          </div>
        </div>

        {/* English Translation */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-700" />
              <span>English Translation</span>
            </h2>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">
              Epigraphical Record
            </span>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs md:text-sm text-slate-800 leading-relaxed italic whitespace-pre-wrap">
            {safeInsc.translation
              ? `“${safeInsc.translation}”`
              : "No direct English translation transcribed in current dataset."}
          </div>
        </div>
      </div>

      {/* Source Citation */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1 shadow-2xs">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Source Publication & Attribution
        </h3>
        <p className="text-sm font-medium text-slate-800">
          {safeInsc.publication || "Inscriptions of Ceylon Series"}
        </p>
      </div>
    </div>
  );
}
