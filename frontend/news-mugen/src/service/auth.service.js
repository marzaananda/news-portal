import { apiClient } from "@/lib/api-client";

export const login = (payload) => apiClient.post("/auth/login", payload);
export const register = (payload) => apiClient.post("/auth/register", payload);
export const refreshToken = (token) =>
  apiClient.post("/auth/refresh", { refreshToken: token });
export const logout = () => apiClient.post("/auth/logout");

export const authService = {
  login,
  register,
  refreshToken,
  logout,
};