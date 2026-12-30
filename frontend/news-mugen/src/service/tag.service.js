import { apiClient } from "@/lib/api-client";

export const getTags = () => apiClient.get("/tags/public");
export const getTagsAdmin = () => apiClient.get("/tags");
export const getTagsChartData = (months = 6) =>
  apiClient.get(`/tags/chart-data?months=${months}`);
export const getTagsUsage = (limit = 10) =>
  apiClient.get(`/tags/usage?limit=${limit}`);
export const getTagById = (id) => apiClient.get(`/tags/${id}`);
export const getTagBySlug = (slug) => apiClient.get(`/tags/slug/${slug}`);
export const createTag = (payload) => apiClient.post("/tags", payload);
export const updateTag = (id, payload) => apiClient.put(`/tags/${id}`, payload);
export const deleteTag = (id) => apiClient.delete(`/tags/${id}`);

export const tagService = {
  getAll: getTagsAdmin,
  getPublic: getTags,
  getChartData: getTagsChartData,
  getUsage: getTagsUsage,
  getById: getTagById,
  getBySlug: getTagBySlug,
  create: createTag,
  update: updateTag,
  remove: deleteTag,
};