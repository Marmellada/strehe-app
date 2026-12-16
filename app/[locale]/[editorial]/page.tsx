import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, editorialCopy } from "@/lib/marketing/articles";
import { articlePath, editorialSegments } from "@/lib/marketing/article-routes";
import { editorialMetadata } from "@/lib/marketing/article-seo";
import { isMarketingLocale } from "@/lib/marketing/content";

type Props = { params: Promise<{ locale: string; editorial: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, editorial } = await params;
  if (!isMarketingLocale(locale) || editorial !== editorialSegments[locale]) return {};
  return editorialMetadata(locale);
}

export default async function ArticleIndex({ params }: Props) {
  const { locale, editorial } = await params;
  if (!isMarketingLocale(locale) || editorial !== editorialSegments[locale]) notFound();
  const copy = editorialCopy[locale];
  return (
    <main className="mx-auto max-w-5xl px-6 py-10 md:py-16">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold leading-tight text-white sm:text-5xl">{copy.label}</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">{copy.description}</p>
      </header>
      <div className="mt-10 grid gap-6">
        {articles[locale].map((article) => (
          <article key={article.id} className="rounded-2xl border border-white/10 bg-slate-950/90 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold leading-snug"><Link className="!text-amber-200 hover:underline" href={articlePath(locale, article.id)}>{article.title}</Link></h2>
            <p className="mt-4 leading-7 text-slate-300">{article.description}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
