import { apiClient } from "@/lib/api-client";

export const commentService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== "" && v !== "all"
      )
    ).toString();
    return apiClient.get(`/comments${query ? `?${query}` : ""}`);
  },
  getByArticle: (articleId) => apiClient.get(`/comments/article/${articleId}`),
  getById: (id) => apiClient.get(`/comments/${id}`),
  create: (payload) => apiClient.post("/comments", payload),
  update: (id, payload) => apiClient.put(`/comments/${id}`, payload),
  updateStatus: (id, status) =>
    apiClient.put(`/comments/${id}/status`, { status }),
  remove: (id) => apiClient.delete(`/comments/${id}`),
};