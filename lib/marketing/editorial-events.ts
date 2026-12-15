import { articleRoutes, type ArticleId } from "./article-routes";
import type { MarketingLocale } from "./content";

export type EditorialEventName = "article_view" | "article_contact_click" | "article_whatsapp_click" | "article_enquiry_success";
export type EditorialEvent = {
  event: EditorialEventName;
  article_id: ArticleId;
  language: MarketingLocale;
};

/** No collector, cookies or queue: a future consent-aware GA4 adapter can subscribe. */
export function emitEditorialEvent(detail: EditorialEvent) {
  window.dispatchEvent(new CustomEvent("strehe:editorial", { detail }));
}

export function articleIdFromSearch(search: string): ArticleId | undefined {
  const value = new URLSearchParams(search).get("article");
  return articleRoutes.find(({ id }) => id === value)?.id;
}

export function articleContactHref(locale: MarketingLocale, id: ArticleId, search = "") {
  const incoming = new URLSearchParams(search);
  // Keep this first so the existing 500-character landing_page cap retains it.
  const params = new URLSearchParams({ article: id });
  // Preserve acquisition tags where present; never forward arbitrary query data.
  for (const field of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "campaign", "gclid", "msclkid", "fbclid"]) {
    const value = incoming.get(field);
    if (value) params.set(field, value.slice(0, 200));
  }
  const hasCampaign = ["utm_source", "utm_medium", "utm_campaign", "campaign"].some((key) => params.has(key));
  if (!hasCampaign) {
    params.set("utm_source", "strehe");
    params.set("utm_medium", "editorial");
    params.set("utm_campaign", "diaspora-owner-guides");
  }
  if (!params.has("utm_content")) params.set("utm_content", id);
  // Existing landing_page stores this identifier even if external utm_content is present.
  params.set("article", id);
  return `/${locale}/contact?${params.toString()}`;
}
