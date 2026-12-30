import { apiClient } from "@/lib/api-client";

export const profileService = {
  getProfile: () => apiClient.get("/users/profile"),
  updateProfile: (payload) => apiClient.put("/users/profile", payload),
  updateSettings: (settings) =>
    apiClient.patch("/users/profile/settings", settings),
  updateOnlineStatus: (isOnline) =>
    apiClient.patch("/users/online-status", { isOnline }),
};