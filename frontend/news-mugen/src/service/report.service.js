import { apiClient } from "@/lib/api-client";

export const reportService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== "" && v !== "all"
      )
    ).toString();
    return apiClient.get(`/reports${query ? `?${query}` : ""}`);
  },
  getCategories: () => apiClient.get("/report-categories"),
  getById: (id) => apiClient.get(`/reports/${id}`),
  create: (payload) => apiClient.post("/reports", payload),
  addNote: (id, note) => apiClient.post(`/reports/${id}/notes`, { note }),
  resolve: (id, payload) => apiClient.patch(`/reports/${id}/resolve`, payload),
};