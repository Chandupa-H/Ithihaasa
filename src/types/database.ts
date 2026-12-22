export interface PoliticalEntity {
  id: number;
  name: string;
  description: string | null;
  start_year: number | null;
  end_year: number | null;
  date_precision: string | null;
  original_date_text: string | null;
  created_at?: string;
}

export interface HistoricalSource {
  url: string | null;
  title: string;
  author: string | null;
  source_type: string | null;
  publication_year: number | null;
}

export interface ChronologyItem {
  display: string;
  start_year: number | null;
  end_year: number | null;
  basis: string;
  note?: string;
}

export interface RulerChronologies {
  scholarly?: ChronologyItem[];
  traditional?: ChronologyItem;
  epigraphic_or_archaeological?: ChronologyItem[];
}

export interface Ruler {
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
  needs_verification?: boolean;
  epigraphic_attestation: string | null;
  epigraphic_note: string | null;
  source_record_id: string | null;
  sources: HistoricalSource[] | null;
  chronologies: RulerChronologies | null;
  created_at?: string;
}

export interface RulerReign {
  id: number;
  ruler_id: number;
  political_entity_id: number | null;
  start_year: number | null;
  end_year: number | null;
  date_precision: string | null;
  original_date_text: string | null;
  notes: string | null;
  created_at?: string;
  // joined relations
  ruler?: any;
  political_entity?: any;
}

export interface Inscription {
  id: number;
  url_id: number;
  inscription_number: string | number | null;
  source_url: string | null;
  publication: string | null;
  site: string | null;
  period_text: string | null;
  language: string | null;
  script: string | null;
  transliteration: string | null;
  translation: string | null;
  created_at?: string;
  updated_at?: string;
  source_period_mapping_id?: number | null;
  images?: InscriptionImage[];
}

export interface InscriptionImage {
  id: number;
  inscription_id: number;
  image_url: string;
  image_type: string | null;
  created_at?: string;
}

export interface HistoricalPeriod {
  id: number;
  name: string;
  start_year: number;
  end_year: number;
  description: string;
  original_date_text?: string;
  sort_order?: number;
}
