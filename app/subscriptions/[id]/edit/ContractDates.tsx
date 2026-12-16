"use client";

import { useState } from "react";
import { commercialKey, computeEndDate } from "@/lib/funnel/package-map";
import { allowedTerms } from "@/lib/funnel/definitions";

type Option = { id: string; label: string };

export function ContractDates({ options, original, start, end, savedPrice }: {
  savedPrice: string; options: Option[]; original: string; start: string; end: string;
}) {
  const [id, setId] = useState(original);
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const key = commercialKey(id);
  const unchanged = id === original && from === start;
  const style = "mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm";
  return <>
    <div><label htmlFor="package_id" className="text-sm font-medium">Package *</label>
      <select id="package_id" name="package_id" required value={id} className={style}
        onChange={e => { setId(e.target.value); setTo(e.target.value === original ? end : ""); }}>
        <option value="" disabled>Select package</option>
        {options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select>
    </div>
    <div><label htmlFor="start_date" className="text-sm font-medium">Start Date *</label>
      <input id="start_date" type="date" name="start_date" required value={from} className={style}
        onChange={e => { setFrom(e.target.value); if (key) setTo(""); }} />
    </div>
    <div><label htmlFor="end_date" className="text-sm font-medium">End Date</label>
      {key ? <select key={id + from} name="end_date" id="end_date" className={style}
        required={!(unchanged && !end)} value={to} onChange={e => setTo(e.target.value)}>
        <option value="" disabled={!(unchanged && !end)}>{unchanged && !end ? "Existing open term" : "Select term"}</option>
        {unchanged && end && <option value={end}>Existing · {end}</option>}
        {from && allowedTerms(key).map(m => {
          const date = computeEndDate(from, m);
          return unchanged && date === end ? null : <option key={m} value={date}>{m} {m === 1 ? "month" : "months"} · {date}</option>;
        })}
      </select> : <input type="date" id="end_date" name="end_date" value={to} onChange={e => setTo(e.target.value)} className={style} />}
    </div>
    <div><label htmlFor="monthly_price" className="text-sm font-medium">Monthly Price *</label>
      <input id="monthly_price" name="monthly_price" type="number" step="0.01" min="0" required
        defaultValue={savedPrice} className={style} />
      <span className="text-xs text-muted-foreground">Existing agreed price. Changing dates does not reprice this agreement.</span>
    </div>
  </>;
}
