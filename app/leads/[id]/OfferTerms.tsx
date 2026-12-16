"use client";

import { useState } from "react";
import { FOUNDING_PACKAGES, allowedTerms, termTotalCents, termMonthlyEquivalentCents, type FoundingPackageKey, type TermMonths } from "@/lib/funnel/definitions";

export function OfferTerms() {
  const [key, setKey] = useState<FoundingPackageKey>("essential_check");
  const [months, setMonths] = useState<TermMonths>(12);
  const style = "mt-2 flex h-10 w-full rounded-md border bg-background px-3 text-sm";
  return <>
    <div><label htmlFor="selected_package" className="text-sm font-medium">Package</label>
      <select name="selected_package" id="selected_package" className={style} value={key} onChange={event => {
        const next = event.target.value as FoundingPackageKey;
        setKey(next);
        if (!allowedTerms(next).includes(months)) setMonths(6);
      }}>
        {Object.entries(FOUNDING_PACKAGES).map(([id, pkg]) => <option key={id} value={id}>{pkg.label}</option>)}
      </select>
    </div>
    <div><label htmlFor="selected_term_months" className="text-sm font-medium">Term</label>
      <select name="selected_term_months" id="selected_term_months" className={style} value={months}
        onChange={event => setMonths(Number(event.target.value) as TermMonths)}>
        {allowedTerms(key).map(m => <option key={m} value={m}>{m} {m === 1 ? "month" : "months"} · €{termTotalCents(key, m) / 100} (€{termMonthlyEquivalentCents(key, m) / 100}/month)</option>)}
      </select>
    </div>
  </>;
}
