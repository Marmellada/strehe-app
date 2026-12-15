import type { ArticleId } from "../article-routes";

export type EditorialArticle = {
  id: ArticleId;
  title: string;
  seoTitle: string;
  description: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
};
