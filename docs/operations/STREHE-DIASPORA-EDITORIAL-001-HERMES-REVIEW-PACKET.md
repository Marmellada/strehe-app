# Strehë diaspora editorial content — Hermes review packet

Prepared: 16 December 2026 (Europe/Warsaw)

## Result and release boundary

Three original guides are implemented in Albanian, English and German: nine complete article pages, three localized indexes, and links from the existing marketing footer. These are all marketing languages in both the repository and the live sitemap. The articles are ready for Hermes review, **not approved for production deployment**. Nothing was pushed or deployed and no production inquiry was submitted.

Review branch: `codex/diaspora-editorial-review`.

Review base: `866d27e` (`origin/main` fetched during this task). Compare only this branch against that base. The initial supplied checkout was `6eaef18` on `release/strehe-controlled-production-plan`; it lacked SEO and legal changes already present on production. The editorial work was transferred onto a fresh branch from current `origin/main`, preserving the newer application, SEO, legal and security code. The intermediate `codex/diaspora-editorial-seo` branch is superseded and is not the release candidate. No merge of that older release history is proposed.

This packet describes the final working changes; the final handoff identifies the candidate commit. Reconfirm the deployed base and the current `main` before release; a fetched Git branch is not proof of a deployed SHA.

## Architecture inspection

- Next.js App Router 16.2.11, React 19, Tailwind and existing `Button`, marketing shell, contact form, company profile and WhatsApp URL helper.
- Existing locale registry: `sq`, `en`, `de`. No existing article/CMS infrastructure on current main; editorial content is typed, repository-owned data, avoiding new dependencies and database changes.
- Public hostname: `www.streheprona.com`; apex redirects there. Private application: `app.streheprona.com`. Existing proxy separates public routes, private application roots and invalid public URLs.
- Existing production SEO helpers in `lib/marketing/seo.ts` provide canonical origins and the original 21 sitemap entries. Existing `lib/marketing/indexing.ts` governs crawler access. Both are reused unchanged.
- The root layout already derives the HTML language from trusted proxy headers. The marketing shell already publishes Organization and WebSite JSON-LD. Both remain unchanged in behavior.
- Existing public rendering reads company settings from Supabase. Editorial text itself does not depend on a database. Articles are server-rendered on demand, consistent with the parent layout; they do not require JavaScript to expose their text or metadata.
- Read-only live HTTP checks returned 200 for `/sq`, `/robots.txt` and `/sitemap.xml`, with Vercel response headers. The live sitemap contains the same three locales. The live robots rules explicitly allow OAI-SearchBot, Googlebot and Bingbot on public paths and protect private prefixes. No deployment settings or firewall were changed.

## Article URLs after approved deployment

These URLs are release targets, not a claim that the new pages are already live.

| Article | Language | URL |
| --- | --- | --- |
| Care while abroad | Albanian | https://www.streheprona.com/sq/artikuj/kush-kujdeset-per-shtepite-e-mergimtareve-ne-kosove |
| Care while abroad | English | https://www.streheprona.com/en/articles/who-cares-for-your-home-in-kosovo-while-you-live-abroad |
| Care while abroad | German | https://www.streheprona.com/de/ratgeber/wer-kuemmert-sich-um-ihr-haus-im-kosovo-wenn-sie-im-ausland-leben |
| Seven-point checklist | Albanian | https://www.streheprona.com/sq/artikuj/7-gjera-kur-shtepia-ne-kosove-mbetet-bosh |
| Seven-point checklist | English | https://www.streheprona.com/en/articles/7-things-to-do-before-leaving-your-kosovo-home-empty |
| Seven-point checklist | German | https://www.streheprona.com/de/ratgeber/7-tipps-wenn-ihr-haus-im-kosovo-monatelang-leer-steht |
| Holiday departure | Albanian | https://www.streheprona.com/sq/artikuj/kthimi-ne-kosove-per-festat-kujdesi-per-shtepine-pas-largimit |
| Holiday departure | English | https://www.streheprona.com/en/articles/visiting-kosovo-for-the-holidays-plan-home-care-before-leaving |
| Holiday departure | German | https://www.streheprona.com/de/ratgeber/feiertage-im-kosovo-hausbetreuung-vor-der-abreise-planen |

Index paths: `/sq/artikuj`, `/en/articles`, `/de/ratgeber`.

## Content, SEO and GEO

- Preserves the requested Albanian titles; the English and German versions contain equivalent guidance and qualifications, rather than untranslated fallback sections.
- Covers water leaks, damp and ventilation, doors and windows, winter preparation, periodic checks, dated photographs, reporting, access and maintenance authorization. The holiday guide explicitly discusses Christmas and New Year visits and arranging care before departure.
- Each article opens with a direct answer and uses descriptive question headings or the seven numbered checklist steps, a linked table of contents and related guides.
- Unique localized SEO title, description and descriptive slug for every article. Self-referencing canonical URLs use the established public origin.
- Reciprocal `sq`, `en`, `de` hreflang entries and `x-default` pointing to the Albanian equivalent, consistent with the site's Albanian-first entry. Language switching maps the article ID to its translated slug and preserves the existing full-document navigation behavior.
- Open Graph Article metadata, locale and alternate locales, publication date, author URL and existing marketing image. Twitter large-image metadata is also included.
- Article and BreadcrumbList JSON-LD matches visible headings, author, date and breadcrumb links. JSON-LD escapes `<`; no reviews, ratings, fabricated individuals, statistics or testimonials are included.
- Visible organizational author links to the localized About page. The candidate publication date is `2026-12-16`; **set this to the real first-publication date at release if the release occurs later**. Do not refresh dates on every build. The same value is shared by visible dates, Open Graph, structured data and article sitemap lastmod.
- Links to localized Services and How It Works, related articles, contact CTAs and WhatsApp. The existing footer makes the index discoverable on desktop and mobile.
- The sitemap preserves all 21 prior public URLs and adds 12 editorial entries, totaling 33. Only the nine articles receive a dated lastmod.
- The existing robots policy is sufficient for these public paths, including search and AI search crawlers covered by `*`. It is intentionally unchanged. Existing app-host `Disallow: /`, X-Robots-Tag, private-route redirects and authentication behavior are preserved.
- The proxy change adds only the localized editorial namespace at index/detail depth. Wrong locale/slug combinations and missing articles follow the existing not-found/noindex behavior.
- Services are described within the published apartment-care scope in Prishtina and Fushë Kosovë, with availability and additional work requiring agreement. Articles do not promise hidden-defect detection, damage prevention, unlimited repairs or 24/7 emergency response. The existing service-activation caveat is included in all three languages.

## Analytics and attribution

The user confirmed that no browser analytics provider is currently configured and requested that none be introduced. No SDK, paid dependency, cookie, local storage, external analytics request or new database field is added.

`ArticleActions` emits provider-neutral browser `CustomEvent`s on `window` under `strehe:editorial`. Each payload contains only `event`, `article_id` and `language`:

| Signal | Meaning | Persistence / authoritative metric |
| --- | --- | --- |
| `article_view` | Article hydrated once per mounted article/locale | Browser event only; no collector or historical total yet |
| `article_contact_click` | Article contact CTA activated | Browser event only; not an inquiry |
| `article_whatsapp_click` | WhatsApp CTA activated | Browser event only; does not prove a message was sent |
| `article_enquiry_success` | Existing contact UI received a success acknowledgment | Browser event only; not a unique lead or consultation count |
| Inquiry | Lead recorded through existing handler | Existing CRM lead is authoritative |
| Confirmed/booked consultation | Existing consultation workflow records a booking | Existing `lead_consultations` status and linked lead are authoritative; never inferred from a click or success page |
| Completed consultation | Existing workflow records completion | Existing completion state/timestamp, separate from booking |

The existing handler deliberately returns success for duplicate and honeypot cases as well as persisted inquiries. Therefore `article_enquiry_success` must **not** be used as the authoritative inquiry or conversion count. Unique inquiries and consultations must be measured from existing records; these server workflows are unchanged.

The direct article contact CTA forwards only the existing campaign/UTM and click-ID allowlist. Existing incoming values are preserved. With no campaign tags, defaults are `utm_source=strehe`, `utm_medium=editorial`, `utm_campaign=diaspora-owner-guides`, and `utm_content=<article-id>`. The stable `article=<article-id>` parameter is placed first, so it survives the existing 500-character `landing_page` cap even when external campaign tags are long. If external `utm_content` exists, it is retained and the article identifier remains available in `landing_page`. Existing form length limits and backend validation still apply.

This is content-source attribution, not a claim to identify a search engine or the visitor's original acquisition channel. Untagged article referrals do not establish whether the reader arrived from organic search, a bookmark or another source.

The existing form captures and persists these values using its established fields. An additional mocked-handler regression covers all nine article/locale combinations. It verifies source, campaign, article ID, locale, landing page and notification attribution without inserting a consultation.

WhatsApp messages include the localized inquiry text, article title/URL, article source, campaign and language. Actual inquiry and consultation attribution requires the normal operator workflow to retain this context when recording the conversation. Opening WhatsApp does not create a CRM record.

For later GA4 integration, register one consent-aware listener before article hydration and forward the allowlisted event/payload to the approved analytics adapter. There is no queue or replay today, so a late listener misses earlier events. Treat UI acknowledgment events as diagnostics, and implement confirmed consultation conversion reporting from the authoritative workflow with deduplication in a separate reviewed change. No measurement ID or secrets are required by this implementation.

Current limitations: no collected browser totals, unique-reader measurement, historic view data, or verified GA4 delivery; browser events require JavaScript; untagged intermediate navigation (article → service → contact) and language changes do not retain the article's original campaign query. Direct article CTAs carry attribution. The existing generic funnel report's scheduled/completed counters are unchanged; it should not be relabeled as a new deduplicated confirmed-consultation report.

## Validation

- `npm run build` with loopback-only placeholder Supabase configuration: PASS, including TypeScript, route compilation and 80 generated static artifacts. Article routes are reported as dynamic server-rendered routes.
- Focused ESLint across changed TS/TSX and tests: PASS.
- `git diff --check`: PASS.
- `npx playwright test --config playwright.editorial.config.ts`: 65/65 PASS before the final link-contrast correction.
- Additional public-contact regression: 1/1 PASS, exercising saved attribution for all nine translations through a mocked existing handler.
- Final editorial browser rerun after the contrast correction: 5/5 PASS (`npx playwright test tests/e2e/editorial.spec.ts --config=playwright.editorial.config.ts --project=editorial-browser`). Final mobile and desktop screenshots were visually rechecked; breadcrumb and author links are readable. Across the suite and added regression, 66 distinct tests passed; the five editorial browser cases additionally passed again after the correction.
- Tested all nine article pages: raw HTML with an AI-search user agent, title, description, self-canonical, reciprocal hreflang, Open Graph, parsed JSON-LD, visible date/author, translated language links and internal-link responses.
- Responsive checks at 360, 768 and 1440 pixels for every article; no horizontal overflow. Screenshots for the first article in each language at mobile and desktop widths are generated at `test-results/editorial-{sq,en,de}-{360,1440}.png`. Visual inspection identified and fixed global-link-color interference on author and breadcrumb links.
- Existing public smoke, metadata, sitemap, legal-page, app noindex, redirect validation, contact rerender attribution, duplicate suppression, honeypot and notification tests passed.
- Browser tests submit only deliberately invalid form input, rejected before database access. Successful persistence and notification cases use mocks. No production database or email request is used for testing.
- All translations were reviewed for complete coverage, consistent service limitations, natural headings, accents and missing/fallback text. Automated checks are not a substitute for final editorial signoff; Hermes should review the supplied copy in all three languages.

Reproduce the isolated build in PowerShell before running the editorial test configuration:

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL='http://127.0.0.1:9'
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY='editorial-test-placeholder'
$env:SUPABASE_SERVICE_ROLE_KEY='editorial-test-placeholder'
$env:NEXT_PUBLIC_SITE_URL='https://www.streheprona.com'
$env:STREHE_APP_ENV='test'
npm run build
npx playwright test --config playwright.editorial.config.ts
```

## Files changed relative to the review base

| File | Purpose |
| --- | --- |
| `app/[locale]/[editorial]/page.tsx` | Localized article index and metadata |
| `app/[locale]/[editorial]/[slug]/page.tsx` | Server-rendered article, breadcrumbs, JSON-LD, related content and CTA |
| `app/[locale]/layout.tsx` | Footer link to localized guide index |
| `app/sitemap.ts` | Append editorial entries to existing sitemap |
| `components/marketing/ArticleActions.tsx` | View/click signals and attribution-aware CTA |
| `components/marketing/ContactRequestForm.tsx` | Success-acknowledgment signal; existing submission and attribution behavior retained |
| `components/marketing/LocaleSwitcher.tsx` | Equivalent translated article links and language attributes |
| `lib/marketing/article-routes.ts` | Stable article IDs, localized route map, canonical origin and publication date |
| `lib/marketing/article-seo.ts` | Article/index metadata and structured data |
| `lib/marketing/articles/types.ts` | Typed editorial content shape |
| `lib/marketing/articles/sq.ts` | Three Albanian articles |
| `lib/marketing/articles/en.ts` | Three English articles |
| `lib/marketing/articles/de.ts` | Three German articles |
| `lib/marketing/articles/index.ts` | Locale registry and localized editorial UI copy |
| `lib/marketing/editorial-events.ts` | Provider-neutral event contract and contact attribution helper |
| `proxy.ts` | Bounded public editorial route recognition |
| `playwright.editorial.config.ts` | Isolated validation configuration |
| `tests/unit/editorial.spec.ts` | Translation, metadata, sitemap, routing and attribution regressions |
| `tests/unit/public-contact.spec.ts` | Saved article attribution regression using existing handler mocks |
| `tests/e2e/editorial.spec.ts` | Crawlability, metadata, responsive layout, links, switching and event flow |
| `tests/e2e/public-website-smoke.spec.ts` | Updated sitemap count/lastmod expectations |
| `docs/operations/STREHE-DIASPORA-EDITORIAL-001-HERMES-REVIEW-PACKET.md` | This implementation and review report |

No dependency, schema, migration, authentication implementation, CRM workflow, customer workflow, legal document or production configuration was changed relative to the review base. The proxy edit adds editorial routing only.

## Outstanding items and deployment readiness

1. Hermes review and owner production approval are pending. No automatic deployment or push is authorized.
2. Confirm the first-publication date, organizational author attribution, translations and current service-activation wording before release.
3. Reconcile the candidate with the actual deployed commit/current main at approval time; release only this bounded diff through the existing runbook. Do not deploy the superseded initial-checkout branch.
4. Analytics limitations above are intentional under the user's instruction. Later collection and confirmed-consultation analytics require a separate approved integration.
5. Vercel firewall/bot configuration and actual crawler indexing were not audited through an authenticated deployment console. Local tests prove application-level access, and read-only production checks confirm the existing public policy. Search ranking or AI citation cannot be guaranteed.
6. After approval and deployment, perform read-only checks on all nine production URLs, reciprocal alternate URLs, robots, sitemap, service/contact links, document language and app-host noindex. Confirm the deployed content date and that no previous sitemap entries were removed. Use existing authorized test procedures for any genuine inquiry/consultation test.

Rollback is the reviewed editorial diff only. No database rollback is needed. The existing release runbook and Hermes review remain the release authority.
