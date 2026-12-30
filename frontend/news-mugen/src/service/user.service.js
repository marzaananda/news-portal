import { apiClient } from "@/lib/api-client";

export const userService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== "" && v !== "all"
      )
    ).toString();
    return apiClient.get(`/users${query ? `?${query}` : ""}`);
  },
  getById: (id) => apiClient.get(`/users/${id}`),
  create: (payload) => apiClient.post("/users", payload),
  update: (id, payload) => apiClient.patch(`/users/${id}`, payload),
  updateRole: (id, role) => apiClient.put(`/users/${id}/role`, { role }),
  remove: (id) => apiClient.delete(`/users/${id}`),
};