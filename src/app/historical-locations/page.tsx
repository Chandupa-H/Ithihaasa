import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { MapPin, Scroll, ArrowRight } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchBar } from "@/components/shared/SearchBar";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Historical Locations & Archaeological Sites | Itihaasa",
  description:
    "Explore ancient Sri Lankan epigraphic sites, cave monasteries, and royal centres across Mihintalē, Anuradhapura, Polonnaruwa, and Sigiriya.",
};

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function HistoricalLocationsPage({ searchParams }: PageProps) {
  const { q } = await searchParams;
  const supabase = createServerClient();

  const { data: inscriptions } = await supabase
    .from("inscriptions")
    .select("site, script, language");

  const siteMap: Record<
    string,
    { count: number; scripts: Set<string>; languages: Set<string> }
  > = {};

  if (inscriptions) {
    inscriptions.forEach((insc) => {
      const siteName = (insc.site || "Unclassified Site").trim();
      if (!siteMap[siteName]) {
        siteMap[siteName] = {
          count: 0,
          scripts: new Set(),
          languages: new Set(),
        };
      }
      siteMap[siteName].count += 1;
      if (insc.script) siteMap[siteName].scripts.add(insc.script);
      if (insc.language) siteMap[siteName].languages.add(insc.language);
    });
  }

  let sitesList = Object.entries(siteMap).map(([site, data]) => ({
    site,
    count: data.count,
    scripts: Array.from(data.scripts),
    languages: Array.from(data.languages),
  }));

  sitesList.sort((a, b) => b.count - a.count);

  if (q && q.trim().length > 0) {
    const query = q.toLowerCase();
    sitesList = sitesList.filter((s) => s.site.toLowerCase().includes(query));
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Archaeological Sites & Epigraphic Locations"
        subtitle="Cataloging prominent ancient monastic complexes, cave shelters, and royal citadels where Early Brahmi and medieval inscriptions have been unearthed."
        badge="Archaeological Topography"
      >
        <SearchBar placeholder="Search archaeological sites (e.g., Mihintale, Sigiriya, Dambulla)..." />
      </PageHeader>

      {sitesList.length === 0 ? (
        <EmptyState
          title="No locations found"
          description={
            q ? `No archaeological site matching "${q}". Try clearing search.` : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sitesList.map((loc) => {
            return (
              <div
                key={loc.site}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 hover:border-amber-400 hover:shadow-lg transition-all duration-200 group shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                          {loc.site}
                        </h3>
                        <span className="text-[10px] text-amber-700 uppercase tracking-wider font-semibold">
                          Epigraphic Findspot
                        </span>
                      </div>
                    </div>

                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                      <Scroll className="w-3 h-3 text-amber-700" />
                      <span>{loc.count}</span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Significant historical sanctuary featuring {loc.count}{" "}
                    {loc.count === 1 ? "cataloged inscription" : "cataloged inscriptions"}{" "}
                    transcribed in {loc.scripts.slice(0, 2).join(", ") || "Early Brahmi"}.
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {loc.scripts.map((sc) => (
                      <span
                        key={sc}
                        className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        {sc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    Findspot density
                  </span>

                  <Link
                    href={`/inscriptions?q=${encodeURIComponent(loc.site)}`}
                    className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 font-semibold group-hover:translate-x-0.5 transition-all"
                  >
                    <span>View Inscriptions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
