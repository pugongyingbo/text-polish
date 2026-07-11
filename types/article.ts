export interface ArticleMeta {
  title: string;
  author: string;
  source: string;
  date: string;
  summary: string;
  coverImage: string;
  showCover: boolean;
}

export const defaultMeta: ArticleMeta = {
  title: "",
  author: "",
  source: "",
  date: new Date().toISOString().split("T")[0],
  summary: "",
  coverImage: "",
  showCover: true,
};
