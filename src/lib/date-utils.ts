export function formatYear(year: number | null | undefined): string {
  if (year === null || year === undefined) return "Date Unknown";

  if (year < 0) {
    const bceYear = Math.abs(year) + 1;
    return `${bceYear} BCE`;
  } else if (year === 0) {
    return "1 BCE";
  } else {
    return `${year} CE`;
  }
}

export function formatYearRange(
  startYear: number | null | undefined,
  endYear: number | null | undefined,
  originalText?: string | null
): string {
  if (originalText && originalText.trim().length > 0) {
    return originalText;
  }

  if (startYear === null && endYear === null) {
    return "Date Unknown";
  }

  if (startYear !== null && startYear !== undefined && endYear !== null && endYear !== undefined) {
    return `${formatYear(startYear)} – ${formatYear(endYear)}`;
  }

  if (startYear !== null && startYear !== undefined) {
    return `from ${formatYear(startYear)}`;
  }

  if (endYear !== null && endYear !== undefined) {
    return `until ${formatYear(endYear)}`;
  }

  return "Date Unknown";
}

/**
 * Format archaeological inscription period_text (e.g. "3 CBC - 1 CCE", "1 CAD - 3 CAD")
 * into clear readable historical dates (e.g. "c. 3rd Century BCE – 1st Century CE")
 */
export function formatInscriptionPeriod(
  periodText?: string | null,
  script?: string | null
): string {
  if (periodText && periodText.trim().length > 0) {
    let formatted = periodText.trim();

    // Replace CBC (Century Before Christ / BCE)
    formatted = formatted.replace(/(\d+)\s*CBC/gi, (_match, p1) => {
      const num = Number(p1);
      const suffix = num === 1 ? "1st" : num === 2 ? "2nd" : num === 3 ? "3rd" : `${num}th`;
      return `${suffix} Century BCE`;
    });

    // Replace CAD / CCE (Century Anno Domini / CE)
    formatted = formatted.replace(/(\d+)\s*(CAD|CCE)/gi, (_match, p1) => {
      const num = Number(p1);
      const suffix = num === 1 ? "1st" : num === 2 ? "2nd" : num === 3 ? "3rd" : `${num}th`;
      return `${suffix} Century CE`;
    });

    return formatted.startsWith("c.") ? formatted : `c. ${formatted}`;
  }

  const s = (script || "").toLowerCase();
  if (s.includes("early brahmi")) {
    return "c. 3rd – 1st Century BCE";
  } else if (s.includes("late brahmi") || s.includes("later brahmi")) {
    return "c. 1st – 5th Century CE";
  } else if (s.includes("sinhala")) {
    return "c. 8th – 12th Century CE";
  }

  return "c. Early Historic Period";
}

export function getUncertaintyColor(precision?: string | null): {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
} {
  const norm = (precision || "").toLowerCase();

  if (norm.includes("disputed")) {
    return {
      badgeBg: "bg-amber-50",
      badgeText: "text-amber-800",
      badgeBorder: "border-amber-300",
    };
  }
  if (norm.includes("traditional")) {
    return {
      badgeBg: "bg-purple-50",
      badgeText: "text-purple-800",
      badgeBorder: "border-purple-300",
    };
  }
  if (norm.includes("approximate") || norm.includes("approx")) {
    return {
      badgeBg: "bg-sky-50",
      badgeText: "text-sky-800",
      badgeBorder: "border-sky-300",
    };
  }
  return {
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-300",
  };
}
