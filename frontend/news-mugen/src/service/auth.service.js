// frontend/news-mugen/src/service/auth.service.js
import { apiClient } from "@/lib/api-client";

export const login = (payload) => apiClient.post("/auth/login", payload);
export const register = (payload) => apiClient.post("/auth/register", payload);
export const refreshToken = () => apiClient.post("/auth/refresh");
export const logout = () => apiClient.post("/auth/logout");
export const logoutAll = () => apiClient.delete("/auth/logout-all");
export const checkToken = (options) =>
  apiClient.get("/auth/check-token", options);

export const authService = {
  login,
  register,
  refreshToken,
  logout,
  logoutAll,
  checkToken,
};