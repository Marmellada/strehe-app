import { pricingCopy, startingPrices } from "@/lib/marketing/pricing";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleActions } from "@/components/marketing/ArticleActions";
import { articles, editorialCopy } from "@/lib/marketing/articles";
import { articleIndexPath, articlePath, articlePublicationDate, editorialSegments, findArticleRoute, siteUrl } from "@/lib/marketing/article-routes";
import { articleStructuredData, editorialMetadata } from "@/lib/marketing/article-seo";
import { getCompanyProfile, toWhatsAppHref } from "@/lib/marketing/company-profile";
import { isMarketingLocale, marketingContent } from "@/lib/marketing/content";

type Props = { params: Promise<{ locale: string; editorial: string; slug: string }> };

async function resolveArticle(params: Props["params"]) {
  const { locale, editorial, slug } = await params;
  if (!isMarketingLocale(locale) || editorial !== editorialSegments[locale]) notFound();
  const route = findArticleRoute(locale, slug);
  if (!route) notFound();
  return { locale, article: articles[locale].find((article) => article.id === route.id)! };
}

export async function generateMetadata({ params }: Props) {
  const { locale, article } = await resolveArticle(params);
  return editorialMetadata(locale, article.id);
}

export default async function ArticlePage({ params }: Props) {
  const { locale, article } = await resolveArticle(params);
  const copy = editorialCopy[locale];
  const company = await getCompanyProfile();
  const home = marketingContent[locale].nav.home;
  const date = new Intl.DateTimeFormat({ sq: "sq-AL", en: "en-GB", de: "de-DE" }[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(articlePublicationDate));
  const whatsappHref = toWhatsAppHref(company.phone, `${copy.whatsappMessage}\n\n${article.title}\n${siteUrl}${articlePath(locale, article.id)}\nSource: website_article_${article.id}\nCampaign: diaspora-owner-guides\nLanguage: ${locale}`);
  return (
    <main className="mx-auto max-w-4xl px-5 py-8 sm:px-6 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleStructuredData(locale, article.id, home)).replace(/</g, "\\u003c") }} />
      <nav aria-label={locale === "sq" ? "Vendndodhja në faqe" : locale === "de" ? "Brotkrümelnavigation" : "Breadcrumb"} className="mb-6 text-sm leading-6 text-slate-300">
        <ol className="flex flex-wrap gap-x-2 gap-y-1">
          <li><Link className="!text-slate-300 hover:underline" href={`/${locale}`}>{home}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link className="!text-slate-300 hover:underline" href={articleIndexPath(locale)}>{copy.label}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="basis-full text-slate-400">{article.title}</li>
        </ol>
      </nav>
      <article className="rounded-2xl border border-white/10 bg-slate-950/95 p-5 sm:p-9">
        <header>
          <h1 className="break-words text-3xl font-semibold leading-tight text-white sm:text-4xl">{article.title}</h1>
          <p className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-400">
            <Link className="!text-slate-300 underline" rel="author" href={`/${locale}/about`}>{copy.author}</Link>
            <span>{copy.published} <time dateTime={articlePublicationDate}>{date}</time></span>
          </p>
          <p className="mt-7 text-lg leading-8 text-slate-200">{article.intro}</p>
        </header>
        <nav aria-label={copy.contents} className="my-8 rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="font-semibold text-white">{copy.contents}</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6">
            {article.sections.map((section, index) => <li key={section.heading}><a className="!text-amber-200 hover:underline" href={`#section-${index + 1}`}>{section.heading}</a></li>)}
          </ul>
        </nav>
        {article.sections.map((section, index) => (
          <section key={section.heading} id={`section-${index + 1}`} className="mt-9 scroll-mt-28">
            <h2 className="text-2xl font-semibold leading-snug text-white">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-4 leading-8 text-slate-300">{paragraph}</p>)}
          </section>
        ))}
        <div className="mt-9 flex flex-col gap-3 border-t border-white/10 pt-6">
          <p className="text-slate-300">{startingPrices(locale)}</p>
          <Link className="!text-amber-200 underline" href={`/${locale}/packages`}>{pricingCopy[locale].compare}</Link>
          <Link className="!text-amber-200 underline" href={`/${locale}/services`}>{copy.services}</Link>
          <Link className="!text-amber-200 underline" href={`/${locale}/how-it-works`}>{copy.process}</Link>
        </div>
      </article>
      <section aria-labelledby="article-contact" className="mt-8 rounded-2xl bg-amber-300 p-6 text-slate-950 sm:p-8">
        <h2 id="article-contact" className="text-2xl font-semibold">{copy.cta}</h2>
        <p className="mt-3 leading-7">{copy.ctaBody}</p>
        <ArticleActions id={article.id} locale={locale} contactLabel={copy.contact} whatsappLabel={copy.whatsapp} whatsappHref={whatsappHref} />
        <p className="mt-6 border-t border-slate-900/20 pt-4 text-sm leading-6">{copy.availability}</p>
      </section>
      <aside className="mt-8 rounded-2xl border border-white/10 bg-slate-950/90 p-6">
        <h2 className="text-xl font-semibold text-white">{copy.related}</h2>
        <ul className="mt-4 space-y-4">
          {articles[locale].filter((item) => item.id !== article.id).map((item) => <li key={item.id}><Link className="!text-amber-200 underline" href={articlePath(locale, item.id)}>{item.title}</Link></li>)}
        </ul>
      </aside>
    </main>
  );
}
