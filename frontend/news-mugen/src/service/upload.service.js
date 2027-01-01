// frontend/news-mugen/src/service/upload.service.js
import { apiClient } from "@/lib/api-client";

export const uploadService = {
  uploadArticleImage: (articleId, file) => {
    const formData = new FormData();
    formData.append("image", file);
    return apiClient.post(`/upload/article/${articleId}`, formData);
  },
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    return apiClient.post("/upload/avatar", formData);
  },
};