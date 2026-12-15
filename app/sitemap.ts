import type { MetadataRoute } from "next";
import { buildPublicSitemap } from "@/lib/marketing/seo";
import { marketingLocales } from "@/lib/marketing/content";
import { articleIndexPath, articleLanguages, articlePath, articlePublicationDate, articleRoutes, siteUrl } from "@/lib/marketing/article-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...buildPublicSitemap(),
    ...marketingLocales.flatMap((locale) => [
      { url: siteUrl + articleIndexPath(locale), alternates: { languages: articleLanguages() } },
      ...articleRoutes.map(({ id }) => ({
        url: siteUrl + articlePath(locale, id), lastModified: articlePublicationDate,
        alternates: { languages: articleLanguages(id) },
      })),
    ]),
  ];
}
