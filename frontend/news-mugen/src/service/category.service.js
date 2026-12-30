import { apiClient } from "@/lib/api-client";

export const categoryService = {
  getAll: () => apiClient.get("/categories"),
  getById: (id) => apiClient.get(`/categories/${id}`),
  getBySlug: (slug) => apiClient.get(`/categories/slug/${slug}`),
  create: (payload) => apiClient.post("/categories", payload),
  update: (id, payload) => apiClient.put(`/categories/${id}`, payload),
  remove: (id) => apiClient.delete(`/categories/${id}`),
};