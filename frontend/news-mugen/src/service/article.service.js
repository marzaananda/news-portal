import { apiClient } from "@/lib/api-client";

const toQuery = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "" && val !== "all") {
      query.append(key, val);
    }
  });
  const str = query.toString();
  return str ? `?${str}` : "";
};

export const getArticles = (params) =>
  apiClient.get(`/articles${toQuery(params)}`);

export const getArticleById = (id) =>
  apiClient.get(`/articles/${id}`);

export const getArticleBySlug = (slug) =>
  apiClient.get(`/articles/slug/${slug}`);

export const getTrendingArticles = (limit = 10) =>
  apiClient.get(`/articles/trending?limit=${limit}`);

export const createArticle = (payload) =>
  apiClient.post("/articles", payload);

export const updateArticle = (id, payload) =>
  apiClient.patch(`/articles/${id}`, payload);

export const publishArticle = (id) =>
  apiClient.patch(`/articles/${id}/publish`);

export const archiveArticle = (id) =>
  apiClient.patch(`/articles/${id}`, { status: "ARCHIVED" });

export const deleteArticle = (id) =>
  apiClient.delete(`/articles/${id}`);

export const articleService = {
  getAll: getArticles,
  getById: getArticleById,
  getBySlug: getArticleBySlug,
  getTrending: getTrendingArticles,
  create: createArticle,
  update: updateArticle,
  publish: publishArticle,
  archive: archiveArticle,
  remove: deleteArticle,
};