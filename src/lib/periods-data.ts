import { HistoricalPeriod } from "@/types/database";
import { createServerClient } from "./supabase/server";

export const CANONICAL_HISTORICAL_PERIODS: HistoricalPeriod[] = [
  {
    id: 1,
    name: "Prehistoric & Protohistoric Period",
    start_year: -1000,
    end_year: -543,
    description: "Mesolithic cultures, Balangoda Man, and early Iron Age megalithic settlements across the island prior to classical chronicle documentation.",
    original_date_text: "Prior to c. 543 BCE",
    sort_order: 1,
  },
  {
    id: 2,
    name: "Early Anuradhapura Period",
    start_year: -542,
    end_year: -250,
    description: "Establishment of early settlements at Tambapanni, Upatissa Nuwara, and Anuradhapura; arrival of Vijaya and introduction of Buddhism under King Devanampiya Tissa.",
    original_date_text: "c. 543 BCE – 250 BCE",
    sort_order: 2,
  },
  {
    id: 3,
    name: "Middle Anuradhapura Period",
    start_year: -250,
    end_year: 428,
    description: "Flourishing of Buddhist monastic universities; construction of Mahathupa (Ruwanwelisaya) by Dutugamunu, writing down of the Pali Tipitaka at Aluvihara under Vattagamani Abhaya, and founding of Abhayagiri.",
    original_date_text: "c. 250 BCE – 428 CE",
    sort_order: 3,
  },
  {
    id: 4,
    name: "Late Anuradhapura Period",
    start_year: 428,
    end_year: 1017,
    description: "Creation of the rock citadel of Sigiriya by King Kashyapa, zenith of the hydraulic cascade system, ending with the South Indian Chola incursions and capture of Mahinda V.",
    original_date_text: "c. 428 – 1017 CE",
    sort_order: 4,
  },
  {
    id: 5,
    name: "Polonnaruwa Period",
    start_year: 1017,
    end_year: 1232,
    description: "Liberation and reunification by Vijayabahu I; artistic and hydraulic golden age under Parakramabahu the Great and Nissanka Malla; Parakrama Samudra and Gal Vihara.",
    original_date_text: "c. 1017 – 1232 CE",
    sort_order: 5,
  },
  {
    id: 6,
    name: "Transitional & Divided Kingdoms",
    start_year: 1232,
    end_year: 1412,
    description: "Southward migration of administrative centers following Kalinga Magha's invasion: capitals at Dambadeniya, Yapahuwa, Kurunegala, and Gampola.",
    original_date_text: "c. 1232 – 1412 CE",
    sort_order: 6,
  },
  {
    id: 7,
    name: "Kotte & Sitawaka Period",
    start_year: 1412,
    end_year: 1597,
    description: "Last complete pre-colonial unification of the island under Parakramabahu VI; early European arrival (Portuguese in 1505); fierce resistance by the Kingdom of Sitawaka under Mayadunne and Rajasinha I.",
    original_date_text: "c. 1412 – 1597 CE",
    sort_order: 7,
  },
  {
    id: 8,
    name: "Kingdom of Kandy & Colonial Period",
    start_year: 1592,
    end_year: 1815,
    description: "The mountain fortress kingdom of Senkadagala (Kandy) resisting Portuguese, Dutch, and British forces for over two centuries until the signing of the Kandyan Convention of 1815.",
    original_date_text: "c. 1592 – 1815 CE",
    sort_order: 8,
  },
];

export async function getHistoricalPeriods(): Promise<HistoricalPeriod[]> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("historical_periods")
      .select("*")
      .order("start_year", { ascending: true });

    if (!error && data && data.length > 0) {
      return data as HistoricalPeriod[];
    }
  } catch {
    // Fall back to canonical dataset
  }
  return CANONICAL_HISTORICAL_PERIODS;
}
