import { apiClient } from "@/lib/api-client";

export const seoService = {
  getByArticle: (articleId) => apiClient.get(`/seo/article/${articleId}`),
  create: (payload) => apiClient.post("/seo", payload),
  update: (id, payload) => apiClient.patch(`/seo/${id}`, payload),
};