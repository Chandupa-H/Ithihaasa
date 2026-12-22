import React from "react";
import { Metadata } from "next";
import { createServerClient } from "@/lib/supabase/server";
import { getHistoricalPeriods } from "@/lib/periods-data";
import { VerticalTimeline } from "@/components/timeline/VerticalTimeline";

export const metadata: Metadata = {
  title: "Itihaasa – Vertical Chronological Timeline",
  description:
    "Explore Sri Lankan history from top to bottom: ancient kingdoms, sovereign rulers, and stone inscriptions from 543 BCE to 1815 CE.",
};

export default async function HomePage() {
  const supabase = createServerClient();

  const periods = await getHistoricalPeriods();

  const { data: entities } = await supabase
    .from("political_entities")
    .select("*")
    .order("start_year", { ascending: true });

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
        needs_verification,
        epigraphic_attestation,
        sources
      ),
      political_entity:political_entities (
        id,
        name,
        description,
        start_year,
        end_year
      )
    `)
    .order("start_year", { ascending: true });

  // Fetch inscriptions with images to display as interactive labels on the timeline
  const { data: inscriptions } = await supabase
    .from("inscriptions")
    .select(`
      id,
      url_id,
      inscription_number,
      site,
      period_text,
      script,
      language,
      transliteration,
      translation,
      images:inscription_images(image_url, image_type)
    `)
    .not("images", "is", null)
    .limit(100);

  return (
    <div className="space-y-6">
      <VerticalTimeline
        periods={periods}
        entities={entities || []}
        reigns={reigns || []}
        inscriptions={inscriptions || []}
      />
    </div>
  );
}
