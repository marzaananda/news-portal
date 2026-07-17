// frontend/news-mugen/src/service/editor-article.service.js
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

export const editorArticleService = {
  /**
   * GET /articles/my/articles - Artikel milik editor sendiri
   */
  getMyArticles: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    return apiRequest(`/articles/my/articles?${query.toString()}`);
  },

  /**
   * GET /articles/:id - Detail artikel
   */
  getArticleById: (id) => apiRequest(`/articles/${id}`),

  /**
   * GET /articles/slug/:slug - Detail artikel by slug
   */
  getArticleBySlug: (slug) => apiRequest(`/articles/slug/${slug}`),

  /**
   * POST /articles - Buat artikel baru
   */
  createArticle: (data) =>
    apiRequest("/articles", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /**
   * PUT /articles/:id - Update artikel
   */
  updateArticle: (id, data) =>
    apiRequest(`/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  /**
   * PATCH /articles/:id/publish - Publish artikel
   */
  publishArticle: (id) =>
    apiRequest(`/articles/${id}/publish`, {
      method: "PATCH",
    }),

  /**
   * PATCH /articles/:id/archive - Archive artikel
   */
  archiveArticle: (id) =>
    apiRequest(`/articles/${id}/archive`, {
      method: "PATCH",
    }),

  /**
   * DELETE /articles/:id - Hapus artikel
   */
  deleteArticle: (id) =>
    apiRequest(`/articles/${id}`, {
      method: "DELETE",
    }),
};