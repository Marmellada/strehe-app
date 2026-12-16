"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import type { ArticleId } from "@/lib/marketing/article-routes";
import type { MarketingLocale } from "@/lib/marketing/content";
import { articleContactHref, emitEditorialEvent } from "@/lib/marketing/editorial-events";

export function ArticleActions({ id, locale, contactLabel, whatsappLabel, whatsappHref }: {
  id: ArticleId;
  locale: MarketingLocale;
  contactLabel: string;
  whatsappLabel: string;
  whatsappHref: string;
}) {
  const viewed = useRef<string | null>(null);
  const contact = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (contact.current) contact.current.href = articleContactHref(locale, id, window.location.search);
    const key = `${locale}:${id}`;
    if (viewed.current === key) return;
    viewed.current = key;
    emitEditorialEvent({ event: "article_view", article_id: id, language: locale });
  }, [id, locale]);

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <Button asChild className="h-auto min-h-10 whitespace-normal bg-slate-950 text-white hover:bg-slate-800">
        <a ref={contact} href={articleContactHref(locale, id)} data-article-contact onClick={(event) => {
          event.currentTarget.href = articleContactHref(locale, id, window.location.search);
          emitEditorialEvent({ event: "article_contact_click", article_id: id, language: locale });
        }}>{contactLabel}</a>
      </Button>
      <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal border-slate-900/30 bg-transparent text-slate-950 hover:bg-white/50">
        <a href={whatsappHref} target="_blank" rel="noreferrer" data-article-whatsapp onClick={() => {
          emitEditorialEvent({ event: "article_whatsapp_click", article_id: id, language: locale });
        }}>{whatsappLabel}</a>
      </Button>
    </div>
  );
}
