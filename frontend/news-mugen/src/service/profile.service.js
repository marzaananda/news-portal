// frontend/news-mugen/src/service/profile.service.js
import { API_URL, handleResponse } from "@/lib/api-client";

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return handleResponse(response);
};

export const profileService = {
  /**
   * GET /users/me
   * Response: { success, data: User }
   */
  getMyProfile: () => apiRequest("/users/me"),

  /**
   * PATCH /users/profile
   * Body: { name?, bio?, location?, website?, avatar? }
   * Response: { success, message, data: User }
   */
  updateProfile: (data) =>
    apiRequest("/users/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  /**
   * GET /users/online-status
   * Response: { success, data: { isOnline, lastSeen } }
   */
  getOnlineStatus: () => apiRequest("/users/online-status"),

  /**
   * PATCH /users/online-status
   * Body: { isOnline: boolean }
   * Response: { success, message, data: { isOnline, lastSeen } }
   */
  updateOnlineStatus: (isOnline) =>
    apiRequest("/users/online-status", {
      method: "PATCH",
      body: JSON.stringify({ isOnline }),
    }),

  /**
   * GET /users/@:username
   * Response: { success, data: User }
   */
  getUserByUsername: (username) => apiRequest(`/users/@${username}`),

  /**
   * GET /users/online
   * Response: { success, data: User[], total: number }
   */
  getOnlineUsers: () => apiRequest("/users/online"),
};