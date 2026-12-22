import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getHistoricalPeriods } from "@/lib/periods-data";

export async function GET() {
  try {
    const supabase = createServerClient();

    // 1. Fetch historical periods
    const periods = await getHistoricalPeriods();

    // 2. Fetch political entities
    const { data: entities, error: entitiesError } = await supabase
      .from("political_entities")
      .select("*")
      .order("start_year", { ascending: true });

    if (entitiesError) {
      console.error("Error fetching political entities:", entitiesError);
    }

    // 3. Fetch ruler reigns joined with rulers & political entities
    const { data: reigns, error: reignsError } = await supabase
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

    if (reignsError) {
      console.error("Error fetching ruler reigns:", reignsError);
    }

    return NextResponse.json({
      periods,
      entities: entities || [],
      reigns: reigns || [],
    });
  } catch (error) {
    console.error("Timeline API exception:", error);
    return NextResponse.json(
      { error: "Failed to load timeline data" },
      { status: 500 }
    );
  }
}
