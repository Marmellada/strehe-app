# Strehë package pricing · Hermes review

Prepared 16 December 2026. The local branch is codex/package-pricing-review. Compare against b70eb5c985f1f0a0f20d7e5ebff144fe256d0707, the preceding unpublished editorial candidate. This branch inherits that work. Review the combined diff separately if releasing both. No push, production migration, customer data change or deployment has occurred.

## Approved catalog

Amounts are euros. Longer terms show the full price and the equivalent per month in parentheses.

| Package | Previous monthly | New monthly | Previous 6 months | New 6 months | Previous 12 months | New 12 months |
| --- | --- | --- | --- | --- | --- | --- |
| Essential Check | Unavailable | 45 | 450 (75) | 234 (39) | 840 (70) | 420 (35) |
| Care Plus | Unavailable | 75 | 720 (120) | 390 (65) | 1,320 (110) | 720 (60) |
| Arrival Ready | Unavailable | Unavailable | 990 (165) | 666 (111) | 1,890 (157.50) | 1,188 (99) |

The existing operational service links specify one, two and two scheduled inspections each month respectively. Arrival Ready includes Care Plus and up to one extra physical Home Refresh in six months or two in twelve. Scheduled inspections remain separate. Extra preparations require agreement and a separate charge. Existing exclusions remain. There is no new fee amount or rule for installments, cancellation, refunds or automatic renewal.

## Implementation and scope

- lib/funnel/definitions.ts is the price and eligibility source in cents. lib/funnel/package-map.ts resolves the existing commercial UUIDs, presents totals in administration and computes inclusive service end dates in UTC. The exclusive anniversary clamps to the last valid target date, then one day is subtracted. For example, a month beginning 31 January 2028 ends 28 February 2028. This handles month overflow differently from the old JavaScript date rollover. Confirm that edge case in review.
- lib/marketing/content.ts, pricing.ts and seo.ts supply translated scope, totals, monthly equivalents, questions and package metadata. The localized packages page uses the existing side-by-side cards as its comparison surface, adds two FAQs and emits eight EUR offers in OfferCatalog JSON-LD. There was no separate public checkout or standalone comparison table. The contact form remains an inquiry form. Contact and editorial pages show the entry package prices and all articles link to the package comparison.
- app/leads/[id]/FunnelPanel.tsx, OfferTerms.tsx and page.tsx display valid terms, totals and the stored duration. The recommendation-only consultation field has no duration or payment controls. New offers retain the previous 12-month default. Moving from a monthly choice to Arrival Ready selects six months. The server validates the pair and calculates the offer independently.
- lib/actions/funnel.ts and activation.ts enforce eligibility at offer creation, invoicing and activation. New activation grants Home Refresh only to Arrival Ready. The existing payment gate and invoice basis remain intact. lib/funnel/offer-pdf.ts derives the equivalent from the stored offer total to prevent the new catalog from changing old proposals.
- app/packages/page.tsx, [id]/page.tsx and [id]/edit/page.tsx display the canonical catalog instead of operational zero placeholders. Noncanonical packages retain their existing custom pricing.
- app/subscriptions/create/page.tsx and CreateSubscriptionForm.tsx validate canonical selections, dates and the monthly equivalent before the existing promotion process. The manual form stores the equivalent in the existing monthly price field. The offer activation path continues to store zero there and use the saved offer total for invoicing. No payment timing is derived from these display values.
- app/subscriptions/[id]/edit/page.tsx and ContractDates.tsx preserve saved dates and agreed prices. Changing a canonical package or dates requires a permitted period. Existing price edits remain explicit administrator decisions. The existing used-versus-allowed constraint remains active.
- playwright.entry-security.config.ts includes the updated tests/unit/activation.spec.ts suite. tests/e2e/public-website-smoke.spec.ts checks translated cards, structured offers, contact rates and responsive layout. tests/e2e/leads-smoke.spec.ts adds the monthly-to-Arrival switch to the authenticated scenario.

## Database and release

Review supabase/migrations/20261216090000_package_terms.sql. It expands the existing lead_offers check to allow one month only for essential_check and care_plus. A subscription trigger enforces the six- or twelve-month period and allowance cap for the canonical Arrival Ready UUID on insert or relevant changes. Unchanged historical values pass through. No rows are repriced or backfilled. Identifiers, policies, payment schedules and historical migrations are unchanged. Existing offer monthly_price_cents continues to represent the entire quoted term in the established flow.

Apply the reviewed migration before enabling monthly offers. Check the deployed constraint, package IDs, service links, and any duplicate custom package names against the release environment. Confirm with a non-production authenticated smoke run covering offer → PDF → invoice → activation, manual creation, promotions and historical edits. For rollback, stop new monthly creation and retain schema compatibility for any monthly records. Do not restore a six/twelve-only constraint over accepted monthly records or deploy an older reader that interprets them as twelve months.

## Evidence

- Production-mode build and TypeScript passed with loopback-only placeholders. Focused ESLint passed. The public app and marketing source scan found no superseded price references. Historical migrations, archived review packets and prior-price test data are intentionally retained.
- Entry security and unit configuration passed 180 tests. The optional database harness skipped 31. The editorial/public configuration passed 69 tests, including three pricing browser cases. The three pricing cases passed again after correcting the mobile hero. Suites overlap and counts should be read separately.
- An isolated Chromium harness exercised the actual React offer, manual creation and edit controls. All eight combinations, monthly-to-Arrival switching, end-date choices, stored-price preservation and totals passed. Docker was unavailable. The authenticated application suite, including the updated leads smoke case, was not run.
- An isolated PGlite PostgreSQL fixture executed the migration against representative tables and checked eight valid offers, invalid terms, monthly Arrival rejection, allowance caps and preservation of existing rows. This does not establish deployed schema parity. Temporary test tooling was installed outside the project. No dependency or lockfile change is required.
- Reproduce public screenshots by setting PRICING_SCREENSHOTS to docs/operations/pricing-review and running the public pricing cases against the isolated build. These captures use fallback company data.

| Language | Desktop | Mobile |
| --- | --- | --- |
| Albanian | [1440 px](pricing-review/sq-1440.png) | [390 px](pricing-review/sq-390.png) |
| English | [1440 px](pricing-review/en-1440.png) | [390 px](pricing-review/en-390.png) |
| German | [1440 px](pricing-review/de-1440.png) | [390 px](pricing-review/de-390.png) |

## Readiness and open decisions

Ready for Hermes review. Production remains pending review, authenticated integration validation, release-base reconciliation and owner approval. Review end-of-month handling and the existing founding-customer 12-month price lock for new short terms. No change was made to that lock. Any new billing schedule, cancellation/refund policy, renewal behavior or fixed fee for extra preparations needs separate business approval. If the editorial candidate ships with this work, confirm its publication date at release.
