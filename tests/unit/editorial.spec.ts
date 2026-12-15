import { expect, test } from "@playwright/test";
import { NextRequest } from "next/server";
import sitemap from "@/app/sitemap";
import { articles } from "@/lib/marketing/articles";
import { articleIndexPath, articleLanguages, articlePath, articlePublicationDate, articleRoutes, siteUrl, translatedEditorialPath } from "@/lib/marketing/article-routes";
import { articleStructuredData, editorialMetadata } from "@/lib/marketing/article-seo";
import { articleContactHref, articleIdFromSearch } from "@/lib/marketing/editorial-events";
import { marketingLocales } from "@/lib/marketing/content";
import { buildRobotsPolicy, PRIVATE_ROUTE_PREFIXES } from "@/lib/marketing/indexing";
import { proxy } from "@/proxy";

test("all nine translations have distinct metadata, matching alternates and complete sections", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const locale of marketingLocales) {
    expect(articles[locale].map(({ id }) => id)).toEqual(articleRoutes.map(({ id }) => id));
    for (const article of articles[locale]) {
      const metadata = editorialMetadata(locale, article.id);
      titles.add(metadata.title as string);
      descriptions.add(metadata.description!);
      expect(metadata.alternates?.canonical).toBe(siteUrl + articlePath(locale, article.id));
      expect(metadata.alternates?.languages).toEqual(articleLanguages(article.id));
      expect(metadata.openGraph).toMatchObject({ type: "article", publishedTime: articlePublicationDate });
      expect(article.sections.length).toBe(article.id === "empty-home-checklist" ? 7 : 5);
      expect(article.intro.length).toBeGreaterThan(150);
      for (const section of article.sections) expect(section.paragraphs.join(" ").length).toBeGreaterThan(150);
      expect(JSON.stringify(article)).not.toMatch(/TODO|Lorem ipsum|\uFFFD/);
      const graph = articleStructuredData(locale, article.id, "Home")["@graph"];
      expect(graph[0]).toMatchObject({ "@type": "Article", inLanguage: locale, headline: article.title, datePublished: articlePublicationDate });
      expect(graph[1].itemListElement?.map(({ position }) => position)).toEqual([1, 2, 3]);
      for (const target of marketingLocales) expect(translatedEditorialPath(articlePath(locale, article.id), target)).toBe(articlePath(target, article.id));
    }
  }
  expect(titles.size).toBe(9);
  expect(descriptions.size).toBe(9);
});

test("sitemap preserves existing 21 pages and adds 12 editorial pages with reciprocal alternates", () => {
  const entries = sitemap();
  expect(entries).toHaveLength(33);
  expect(new Set(entries.map(({ url }) => url)).size).toBe(33);
  for (const locale of marketingLocales) {
    expect(entries.some(({ url }) => url === siteUrl + articleIndexPath(locale))).toBe(true);
    for (const { id } of articleRoutes) {
      expect(entries.find(({ url }) => url === siteUrl + articlePath(locale, id))).toMatchObject({ alternates: { languages: articleLanguages(id) }, lastModified: articlePublicationDate });
    }
  }
});

test("public article hosts redirect correctly without broadening private access", async () => {
  for (const locale of marketingLocales) {
    for (const path of [articleIndexPath(locale), ...articleRoutes.map(({ id }) => articlePath(locale, id))]) {
      const response = await proxy(new NextRequest(siteUrl + path));
      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-request-x-strehe-surface")).toBe("public");
      expect(response.headers.get("x-middleware-request-x-strehe-locale")).toBe(locale);
      const app = await proxy(new NextRequest("https://app.streheprona.com" + path));
      expect(app.headers.get("location")).toBe(siteUrl + path);
      expect(app.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    }
  }
  for (const path of ["/dashboard", "/clients", "/operator/inbox", "/keys"]) {
    const response = await proxy(new NextRequest(siteUrl + path));
    expect(response.headers.get("location")).toBe("https://app.streheprona.com" + path);
  }
  const rules = buildRobotsPolicy("www.streheprona.com").rules;
  expect(Array.isArray(rules)).toBe(true);
  for (const rule of Array.isArray(rules) ? rules : [rules]) {
    expect(rule.allow).toBe("/");
    expect(rule.disallow).toEqual([...PRIVATE_ROUTE_PREFIXES]);
  }
  expect(buildRobotsPolicy("app.streheprona.com").rules).toEqual({ userAgent: "*", disallow: "/" });
});

test("article attribution fits existing contact fields without replacing external campaigns", () => {
  const organic = new URL(articleContactHref("sq", "care-abroad"), siteUrl);
  expect(organic.searchParams.get("utm_campaign")).toBe("diaspora-owner-guides");
  expect(organic.searchParams.get("utm_content")).toBe("care-abroad");
  const external = new URL(articleContactHref("de", "holiday-return", "?utm_source=newsletter&utm_medium=email&utm_campaign=winter&utm_content=button&gclid=sample&secret=omit"), siteUrl);
  expect(external.searchParams.get("utm_campaign")).toBe("winter");
  expect(external.searchParams.get("utm_content")).toBe("button");
  expect(external.searchParams.get("gclid")).toBe("sample");
  expect(external.searchParams.has("secret")).toBe(false);
  expect(articleIdFromSearch(external.search)).toBe("holiday-return");
  expect(articleIdFromSearch("?article=unknown")).toBeUndefined();
  const long = articleContactHref("en", "care-abroad", `?utm_source=${"a".repeat(200)}&utm_campaign=${"b".repeat(200)}&utm_content=${"c".repeat(200)}`);
  expect(long.slice(0, 500)).toContain("article=care-abroad");
});
