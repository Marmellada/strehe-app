/**
 * Maps commercial package keys (from FOUNDING_PACKAGES) to
 * operational package UUIDs in the app's packages table.
 *
 * The canonical package IDs are created by migration
 * 20260810140000_create_canonical_launch_packages.sql.
 */
import { allowedTerms, termTotalCents, type TermMonths, type FoundingPackageKey } from "./definitions";

export const COMMERCIAL_PACKAGE_MAP: Record<
  FoundingPackageKey,
  { packageId: string; serviceId: string }
> = {
  essential_check: {
    packageId: "e0000000-0000-4000-a000-000000000002",
    serviceId: "e0000000-0000-4000-a000-000000000001",
  },
  care_plus: {
    packageId: "e0000000-0000-4000-a000-000000000003",
    serviceId: "e0000000-0000-4000-a000-000000000001",
  },
  arrival_ready: {
    packageId: "e0000000-0000-4000-a000-000000000004",
    serviceId: "e0000000-0000-4000-a000-000000000001",
  },
};

export function commercialKey(id: string) {
  return (Object.keys(COMMERCIAL_PACKAGE_MAP) as FoundingPackageKey[]).find(
    key => COMMERCIAL_PACKAGE_MAP[key].packageId === id.toLowerCase()
  );
}

export function commercialPrices(id: string) {
  const key = commercialKey(id);
  return key && allowedTerms(key).map(m => m + " mo €" + termTotalCents(key, m) / 100).join(" · ");
}

// Inclusive service end. Clamp the exclusive anniversary to the target month.
export function computeEndDate(start: string, months: TermMonths) {
  const date = new Date(start + "T00:00:00Z");
  const day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
  date.setUTCDate(Math.min(day, date.getUTCDate()) - 1);
  return date.toISOString().slice(0, 10);
}
