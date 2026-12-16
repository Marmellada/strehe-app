import type { Metadata } from "next";
import { articleIndexPath, articleLanguages, articlePath, articlePublicationDate, siteUrl, type ArticleId } from "./article-routes";
import { articles, editorialCopy } from "./articles";
import type { MarketingLocale } from "./content";

const ogLocales = { sq: "sq_AL", en: "en_GB", de: "de_DE" };

export function editorialMetadata(locale: MarketingLocale, id?: ArticleId): Metadata {
  const article = articles[locale].find((item) => item.id === id);
  const title = article?.seoTitle ?? `${editorialCopy[locale].label} | Strehë`;
  const description = article?.description ?? editorialCopy[locale].description;
  const url = siteUrl + (id ? articlePath(locale, id) : articleIndexPath(locale));
  return {
    metadataBase: new URL(siteUrl), title, description,
    alternates: { canonical: url, languages: articleLanguages(id) },
    openGraph: {
      title, description, url, siteName: "Strehë", locale: ogLocales[locale],
      alternateLocale: Object.entries(ogLocales).filter(([key]) => key !== locale).map(([, value]) => value),
      images: [{ url: `${siteUrl}/marketing/home-hero-v2.webp`, alt: "Strehë" }],
      ...(article ? { type: "article" as const, publishedTime: articlePublicationDate, authors: [`${siteUrl}/${locale}/about`] } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images: [`${siteUrl}/marketing/home-hero-v2.webp`] },
    ...(article ? { authors: [{ name: editorialCopy[locale].author, url: `${siteUrl}/${locale}/about` }] } : {}),
  };
}

export function articleStructuredData(locale: MarketingLocale, id: ArticleId, homeLabel: string) {
  const article = articles[locale].find((item) => item.id === id)!;
  const url = siteUrl + articlePath(locale, id);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", "@id": `${url}#article`, url,
        headline: article.title, description: article.description,
        inLanguage: locale, datePublished: articlePublicationDate,
        image: [`${siteUrl}/marketing/home-hero-v2.webp`],
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        author: { "@type": "Organization", name: editorialCopy[locale].author, url: `${siteUrl}/${locale}/about` },
        publisher: { "@type": "Organization", name: "Strehë", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: homeLabel, item: `${siteUrl}/${locale}` },
          { "@type": "ListItem", position: 2, name: editorialCopy[locale].label, item: siteUrl + articleIndexPath(locale) },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };
}
