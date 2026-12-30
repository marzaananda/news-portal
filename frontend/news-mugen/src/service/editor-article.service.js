import { apiClient } from "@/lib/api-client";

export const editorArticleService = {
  getMyArticles: () => apiClient.get("/articles/my/articles"),
  getById: (id) => apiClient.get(`/articles/${id}`),
  create: (payload) => apiClient.post("/articles", payload),
  update: (id, payload) => apiClient.patch(`/articles/${id}`, payload),
  remove: (id) => apiClient.delete(`/articles/${id}`),
};