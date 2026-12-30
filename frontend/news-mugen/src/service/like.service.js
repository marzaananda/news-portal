import { apiClient } from "@/lib/api-client";

export const likeService = {
  toggleArticleLike: (articleId) =>
    apiClient.post("/likes", { articleId }),
  getArticleLikes: (articleId) =>
    apiClient.get(`/likes/article/${articleId}`),
  checkStatus: (articleId) =>
    apiClient.get(`/likes/article/${articleId}/status`),
};