import { expect, test } from "@playwright/test";
import { articles } from "@/lib/marketing/articles";
import { articleIndexPath, articleLanguages, articlePath, articlePublicationDate, articleRoutes, siteUrl } from "@/lib/marketing/article-routes";
import { marketingLocales } from "@/lib/marketing/content";

for (const locale of marketingLocales) {
  test(`${locale}: all articles render crawlable content, metadata, schema, links and responsive layouts`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const paths = new Set<string>();
    for (const article of articles[locale]) {
      const path = articlePath(locale, article.id);
      const raw = await request.get(path, { headers: { "User-Agent": "OAI-SearchBot" } });
      expect(raw.status()).toBe(200);
      const html = await raw.text();
      expect(html).toContain(article.title);
      expect(html).toContain(article.sections[0].paragraphs[0]);
      expect(html).toContain('type="application/ld+json"');
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveText(article.title);
      await expect(page).toHaveTitle(article.seoTitle);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", article.description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", siteUrl + path);
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", siteUrl + path);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", article.seoTitle);
      for (const [lang, url] of Object.entries(articleLanguages(article.id))) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute("href", url);
      }
      const graphs = await page.locator('script[type="application/ld+json"]').allTextContents();
      const graph = graphs.map((text) => JSON.parse(text)).find((data) => data["@graph"]?.some((entry: { "@type": string }) => entry["@type"] === "Article"))["@graph"];
      expect(graph[0]).toMatchObject({ headline: article.title, inLanguage: locale, datePublished: articlePublicationDate });
      expect(graph[1].itemListElement.at(-1).item).toBe(siteUrl + path);
      await expect(page.locator("time")).toHaveAttribute("datetime", articlePublicationDate);
      for (const width of [360, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.locator("h1")).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        await expect(page.locator("[data-article-contact]")).toBeVisible();
        if (article.id === "care-abroad" && width !== 768) await page.screenshot({ path: `test-results/editorial-${locale}-${width}.png`, fullPage: true });
      }
      for (const href of await page.locator('main a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")!))) paths.add(href);
      const wa = new URL(await page.locator("[data-article-whatsapp]").getAttribute("href") ?? "");
      expect(wa.hostname).toBe("wa.me");
      expect(wa.searchParams.get("text")).toContain(`website_article_${article.id}`);
      for (const target of marketingLocales) await expect(page.locator(`header a[hreflang="${target}"]`)).toHaveAttribute("href", articlePath(target, article.id));
    }
    for (const path of paths) expect((await request.get(path)).status(), path).toBe(200);
    await page.goto(`/${locale}`);
    await expect(page.locator(`footer a[href="${articleIndexPath(locale)}"]`)).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("language switches open the equivalent article and invalid translations are not indexable", async ({ page, request }) => {
  await page.goto(articlePath("sq", "care-abroad"));
  await page.locator('header a[hreflang="de"]').click();
  await expect(page).toHaveURL(new RegExp(articlePath("de", "care-abroad")));
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  for (const path of ["/en/articles/missing", `/de/ratgeber/${articleRoutes[0].slugs.en}`, "/en/artikuj"]) {
    const response = await request.get(path);
    const body = await response.text();
    expect(response.status() === 404 || (response.status() === 200 && /noindex/.test(body))).toBe(true);
    expect(response.url()).not.toContain("auth/login");
  }
});

test("article events are separate and campaign attribution reaches the unchanged contact form", async ({ page }) => {
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.assign(window, { editorialTestEvents: events });
    window.addEventListener("strehe:editorial", (event) => events.push((event as CustomEvent).detail));
  });
  await page.goto(articlePath("en", "care-abroad") + "?utm_source=newsletter&utm_medium=email&utm_campaign=holiday&utm_content=story");
  await expect.poll(() => page.evaluate(() => (window as unknown as { editorialTestEvents: unknown[] }).editorialTestEvents.length)).toBe(1);
  await page.locator("[data-article-contact]").evaluate((link) => link.addEventListener("click", (event) => event.preventDefault()));
  await page.locator("[data-article-whatsapp]").evaluate((link) => link.addEventListener("click", (event) => event.preventDefault()));
  await page.locator("[data-article-contact]").click();
  await page.locator("[data-article-whatsapp]").click();
  const events = await page.evaluate(() => (window as unknown as { editorialTestEvents: { event: string }[] }).editorialTestEvents);
  expect(events.map(({ event }) => event)).toEqual(["article_view", "article_contact_click", "article_whatsapp_click"]);
  const href = await page.locator("[data-article-contact]").getAttribute("href");
  await page.goto(href!);
  for (const [key, value] of Object.entries({ utm_source: "newsletter", utm_medium: "email", utm_campaign: "holiday", utm_content: "story" })) {
    await expect(page.locator(`input[name="${key}"]`)).toHaveValue(value);
  }
  await expect(page.locator('input[name="landing_page"]')).toHaveValue(/article=care-abroad/);
  await page.locator('input[name="name"]').fill("---");
  await page.locator('input[name="contact"]').fill("editorial-test@example.com");
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText("Please add a valid name and email or phone.", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { editorialTestEvents: unknown[] }).editorialTestEvents)).toEqual([]);
  await expect(page.locator('input[name="landing_page"]')).toHaveValue(/article=care-abroad/);
});
