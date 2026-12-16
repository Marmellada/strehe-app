import type { MarketingLocale } from "./content";
import { allowedTerms, termTotalCents, type FoundingPackageKey } from "../funnel/definitions";

export const pricingCopy = {
  en: { unit: "month", terms: {1:"Monthly",6:"6 months",12:"12 months"}, minimum: "No monthly option. Minimum term of 6 months.", extra: "Additional preparations are charged separately by agreement.", compare: "Compare packages", question: "Can I choose a monthly contract?", answer: "Essential Check and Care Plus are available monthly. Arrival Ready requires 6 or 12 months. Monthly equivalents are for comparison.", refresh: "How many Home Refresh visits are included?", detail: "Arrival Ready includes up to one extra visit in six months or two in twelve months. These visits do not replace scheduled inspections." },
  sq: { unit: "muaj", terms: {1:"Mujore",6:"6 muaj",12:"12 muaj"}, minimum: "Nuk ofrohet paketë mujore. Afati minimal është 6 muaj.", extra: "Përgatitjet shtesë tarifohen veçmas sipas marrëveshjes.", compare: "Krahasoni paketat", question: "A mund të zgjedh kontratë mujore?", answer: "Essential Check dhe Care Plus ofrohen edhe për një muaj. Arrival Ready kërkon kontratë 6 ose 12 muaj. Vlerat mujore për afatet më të gjata shërbejnë për krahasim.", refresh: "Sa vizita Home Refresh përfshihen?", detail: "Arrival Ready përfshin deri në një vizitë shtesë për gjashtë muaj ose dy për dymbëdhjetë muaj. Ato nuk zëvendësojnë kontrollet e planifikuara." },
  de: { unit: "Monat", terms: {1:"Monatlich",6:"6 Monate",12:"12 Monate"}, minimum: "Kein Monatsvertrag. Mindestlaufzeit 6 Monate.", extra: "Weitere Vorbereitungen werden nach Vereinbarung separat berechnet.", compare: "Pakete vergleichen", question: "Kann ich einen Monatsvertrag wählen?", answer: "Essential Check und Care Plus sind monatlich verfügbar. Für Arrival Ready gilt eine Laufzeit von 6 oder 12 Monaten. Die Monatswerte für längere Laufzeiten dienen dem Vergleich.", refresh: "Wie viele Home-Refresh-Besuche sind enthalten?", detail: "Arrival Ready umfasst bis zu einen zusätzlichen Besuch in sechs Monaten oder zwei in zwölf Monaten. Sie ersetzen keine planmäßigen Kontrollen." },
};

export function packageRates(locale: MarketingLocale, key: FoundingPackageKey) {
  const copy = pricingCopy[locale];
  return allowedTerms(key).map(months => {
    const price = termTotalCents(key, months) / 100;
    const equivalent = "€" + price / months + "/" + copy.unit;
    const total = months === 1 ? equivalent : "€" + price.toLocaleString("en-US");
    return { months, price, label: copy.terms[months], equivalent, total };
  });
}

export function startingPrices(locale: MarketingLocale) {
  return "Essential Check · " + packageRates(locale, "essential_check").map(r => r.months === 1
    ? r.total : r.label + " " + r.total + " (" + r.equivalent + ")").join(" · ");
}
