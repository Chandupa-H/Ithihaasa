import { createServerClient } from "@/lib/supabase/server";
import { getHistoricalPeriods } from "@/lib/periods-data";
import { formatYear, formatInscriptionPeriod } from "@/lib/date-utils";

export interface RetrievedInscription {
  id: number;
  url_id: number;
  inscription_number: string | number | null;
  site: string | null;
  period_text: string | null;
  language: string | null;
  script: string | null;
  transliteration: string | null;
  translation: string | null;
  publication: string | null;
  source_url: string | null;
  images?: Array<{ id?: number; image_url: string; image_type: string | null }>;
}

export interface RetrievedRuler {
  id: number;
  name: string;
  alternative_names: string[] | null;
  description: string | null;
  birth_year: number | null;
  death_year: number | null;
  date_precision: string | null;
  original_date_text: string | null;
  political_entity_context: string | null;
  capital: string | null;
  historical_status: string | null;
  uncertainty_notes: string | null;
  epigraphic_attestation: string | null;
  epigraphic_note: string | null;
}

export interface RetrievedEntity {
  id: number;
  name: string;
  description: string | null;
  start_year: number | null;
  end_year: number | null;
  date_precision: string | null;
  original_date_text: string | null;
}

export interface RetrievalBundle {
  inscriptions: RetrievedInscription[];
  rulers: RetrievedRuler[];
  entities: RetrievedEntity[];
  contextText: string;
}

function sanitizeTerm(term: string): string {
  return term.replace(/[%_,'"*()]/g, "").trim();
}

function truncate(str: string | null | undefined, maxLen: number): string {
  if (!str) return "";
  const clean = str.replace(/\s+/g, " ").trim();
  return clean.length > maxLen ? clean.slice(0, maxLen - 1) + "…" : clean;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Checks whether `term` appears as a whole word (not inside another word like "towards" for "war").
 * Uses ASCII letter boundaries so diacritics (ā, ē, ś, ṇ) don't cause false splits.
 */
function hasWholeWordMatch(fields: Array<string | null | undefined>, term: string): boolean {
  const escaped = escapeRegex(term);
  const regex = new RegExp(`(?<![a-zA-Z])${escaped}(?![a-zA-Z])`, "i");
  return fields.some((f) => (f ? regex.test(f) : false));
}

/**
 * Retrieves grounded historical evidence from Supabase across inscriptions,
 * rulers, political entities, and historical periods.
 */
export async function retrieveHistoricalEvidence(params: {
  inscriptionTerms: string[];
  rulerTerms: string[];
  entityTerms: string[];
  rawQuery: string;
}): Promise<RetrievalBundle> {
  const supabase = createServerClient();

  const inscTerms = Array.from(
    new Set(params.inscriptionTerms.map(sanitizeTerm).filter((t) => t.length >= 2))
  ).slice(0, 8);

  const rulerTerms = Array.from(
    new Set(params.rulerTerms.map(sanitizeTerm).filter((t) => t.length >= 2))
  ).slice(0, 6);

  const entityTerms = Array.from(
    new Set(params.entityTerms.map(sanitizeTerm).filter((t) => t.length >= 2))
  ).slice(0, 6);

  // 1. Fetch all 8 periods + all 16 political entities (small fixed reference tables)
  const [periods, entitiesRes] = await Promise.all([
    getHistoricalPeriods(),
    supabase
      .from("political_entities")
      .select("id, name, description, start_year, end_year, date_precision, original_date_text")
      .order("start_year", { ascending: true }),
  ]);

  const allEntities = (entitiesRes.data || []) as RetrievedEntity[];

  // 2. Search inscriptions across multiple terms in parallel (with whole-word verification)
  const inscMap = new Map<number, { item: RetrievedInscription; score: number }>();

  await Promise.all(
    inscTerms.map(async (term) => {
      if (!term) return;
      const { data } = await supabase
        .from("inscriptions")
        .select(
          `
          id,
          url_id,
          inscription_number,
          site,
          period_text,
          language,
          script,
          transliteration,
          translation,
          publication,
          source_url,
          images:inscription_images(id, image_url, image_type)
        `
        )
        .or(
          `translation.ilike.%${term}%,transliteration.ilike.%${term}%,site.ilike.%${term}%,script.ilike.%${term}%,period_text.ilike.%${term}%`
        )
        .limit(20);

      if (data) {
        for (const row of data as unknown as RetrievedInscription[]) {
          // Verify whole-word match to prevent substring false positives (e.g. "towards" matching "war")
          const matched = hasWholeWordMatch(
            [row.translation, row.transliteration, row.site, row.script, row.period_text],
            term
          );
          if (!matched) continue;

          const existing = inscMap.get(row.id);
          const hasImgBonus = row.images && row.images.length > 0 ? 0.4 : 0;
          const hasTransBonus = row.translation ? 0.5 : 0;
          if (existing) {
            existing.score += 1;
          } else {
            inscMap.set(row.id, { item: row, score: 1 + hasImgBonus + hasTransBonus });
          }
        }
      }
    })
  );

  const topInscriptions = Array.from(inscMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.item);

  // 3. Search rulers across extracted terms (with whole-word verification)
  const rulerMap = new Map<number, { item: RetrievedRuler; score: number }>();

  await Promise.all(
    rulerTerms.map(async (term) => {
      if (!term) return;
      const { data } = await supabase
        .from("rulers")
        .select(
          `
          id,
          name,
          alternative_names,
          description,
          birth_year,
          death_year,
          date_precision,
          original_date_text,
          political_entity_context,
          capital,
          historical_status,
          uncertainty_notes,
          epigraphic_attestation,
          epigraphic_note
        `
        )
        .or(
          `name.ilike.%${term}%,description.ilike.%${term}%,capital.ilike.%${term}%,political_entity_context.ilike.%${term}%,epigraphic_note.ilike.%${term}%`
        )
        .limit(12);

      if (data) {
        for (const row of data as unknown as RetrievedRuler[]) {
          const matched = hasWholeWordMatch(
            [row.name, row.description, row.capital, row.political_entity_context, row.epigraphic_note],
            term
          );
          if (!matched) continue;

          const existing = rulerMap.get(row.id);
          const exactNameBonus = row.name.toLowerCase().includes(term.toLowerCase()) ? 2 : 0;
          if (existing) {
            existing.score += 1 + exactNameBonus;
          } else {
            rulerMap.set(row.id, { item: row, score: 1 + exactNameBonus });
          }
        }
      }
    })
  );

  const topRulers = Array.from(rulerMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.item);

  // 4. Filter relevant political entities for evidence chips (all 16 go into LLM context)
  const matchedEntities =
    entityTerms.length > 0
      ? allEntities.filter((e) =>
          entityTerms.some(
            (t) =>
              e.name.toLowerCase().includes(t.toLowerCase()) ||
              (e.description || "").toLowerCase().includes(t.toLowerCase())
          )
        )
      : [];

  // 5. Assemble compact, token-budgeted context text for the LLM (keeps well under 8,000 TPM)
  const sections: string[] = [];

  sections.push(
    "### HISTORICAL PERIODS\n" +
      periods
        .map(
          (p) =>
            `- ${p.name} (${p.original_date_text || `${formatYear(p.start_year)}–${formatYear(p.end_year)}`}): ${truncate(p.description, 110)}`
        )
        .join("\n")
  );

  sections.push(
    "### KINGDOMS\n" +
      allEntities
        .map(
          (e) =>
            `- ${e.name} (${e.original_date_text || `${formatYear(e.start_year)}–${formatYear(e.end_year)}`})${e.description ? `: ${truncate(e.description, 85)}` : ""}`
        )
        .join("\n")
  );

  if (topRulers.length > 0) {
    sections.push(
      "### RETRIEVED RULERS\n" +
        topRulers
          .map((r) => {
            const parts = [
              `- **${r.name}**`,
              `Dates: ${r.original_date_text || `${formatYear(r.birth_year)}–${formatYear(r.death_year)}`} (${r.date_precision || "n/a"})`,
              r.political_entity_context ? `Realm: ${r.political_entity_context}` : "",
              r.capital ? `Capital: ${r.capital}` : "",
              r.description ? `Bio: ${truncate(r.description, 240)}` : "",
              r.uncertainty_notes ? `Uncertainty: ${truncate(r.uncertainty_notes, 160)}` : "",
            ].filter(Boolean);
            return parts.join(" | ");
          })
          .join("\n")
    );
  }

  if (topInscriptions.length > 0) {
    sections.push(
      "### RETRIEVED STONE INSCRIPTIONS\n" +
        topInscriptions
          .map((i) => {
            const periodLabel = formatInscriptionPeriod(i.period_text, i.script);
            const parts = [
              `- **Inscription #${i.inscription_number ?? i.id}**`,
              `Site: ${i.site || "Unknown"}`,
              `Period: ${periodLabel}`,
              i.script ? `Script: ${i.script}` : "",
              i.transliteration ? `Transliteration: "${truncate(i.transliteration, 160)}"` : "",
              i.translation ? `Translation: "${truncate(i.translation, 360)}"` : "",
            ].filter(Boolean);
            return parts.join(" | ");
          })
          .join("\n")
    );
  } else {
    sections.push(
      "### RETRIEVED STONE INSCRIPTIONS\nNo matching stone inscriptions were found in the database for this query."
    );
  }

  const fullContext = sections.join("\n\n");
  const contextText = fullContext.length > 9500 ? fullContext.slice(0, 9500) + "\n…" : fullContext;

  return {
    inscriptions: topInscriptions,
    rulers: topRulers,
    entities: matchedEntities.slice(0, 4),
    contextText,
  };
}
