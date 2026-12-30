import { apiClient } from "@/lib/api-client";

export const uploadService = {
  uploadArticleImage: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/upload/article", formData);
  },
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/upload/avatar", formData);
  },
};