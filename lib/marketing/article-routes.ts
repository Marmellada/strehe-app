import { marketingLocales, type MarketingLocale } from "./content";
import { PUBLIC_SITE_URL } from "./seo";

export const editorialSegments: Record<MarketingLocale, string> = {
  sq: "artikuj", en: "articles", de: "ratgeber",
};

export const articleRoutes = [
  { id: "care-abroad", slugs: {
    sq: "kush-kujdeset-per-shtepite-e-mergimtareve-ne-kosove",
    en: "who-cares-for-your-home-in-kosovo-while-you-live-abroad",
    de: "wer-kuemmert-sich-um-ihr-haus-im-kosovo-wenn-sie-im-ausland-leben",
  } },
  { id: "empty-home-checklist", slugs: {
    sq: "7-gjera-kur-shtepia-ne-kosove-mbetet-bosh",
    en: "7-things-to-do-before-leaving-your-kosovo-home-empty",
    de: "7-tipps-wenn-ihr-haus-im-kosovo-monatelang-leer-steht",
  } },
  { id: "holiday-return", slugs: {
    sq: "kthimi-ne-kosove-per-festat-kujdesi-per-shtepine-pas-largimit",
    en: "visiting-kosovo-for-the-holidays-plan-home-care-before-leaving",
    de: "feiertage-im-kosovo-hausbetreuung-vor-der-abreise-planen",
  } },
] as const;

export type ArticleId = (typeof articleRoutes)[number]["id"];
export const siteUrl = PUBLIC_SITE_URL;
// Editorial date: confirm against the actual first publication at release.
export const articlePublicationDate = "2026-12-16";

export function articleIndexPath(locale: MarketingLocale) {
  return `/${locale}/${editorialSegments[locale]}`;
}

export function articlePath(locale: MarketingLocale, id: ArticleId) {
  const route = articleRoutes.find((article) => article.id === id)!;
  return `${articleIndexPath(locale)}/${route.slugs[locale]}`;
}

export function findArticleRoute(locale: MarketingLocale, slug: string) {
  return articleRoutes.find((article) => article.slugs[locale] === slug);
}

export function articleLanguages(id?: ArticleId) {
  return Object.fromEntries([
    ...marketingLocales.map((locale) => [locale, siteUrl + (id ? articlePath(locale, id) : articleIndexPath(locale))]),
    ["x-default", siteUrl + (id ? articlePath("sq", id) : articleIndexPath("sq"))],
  ]);
}

export function translatedEditorialPath(pathname: string, target: MarketingLocale) {
  const [locale, section, slug, extra] = pathname.split("/").filter(Boolean);
  if (!marketingLocales.includes(locale as MarketingLocale) || extra) return null;
  const source = locale as MarketingLocale;
  if (section !== editorialSegments[source]) return null;
  if (!slug) return articleIndexPath(target);
  const route = findArticleRoute(source, slug);
  return route ? articlePath(target, route.id) : articleIndexPath(target);
}
