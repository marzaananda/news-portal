import { API_URL, handleResponse } from "@/lib/api-client";

// ============ SHARED FETCH HELPER ============
async function authFetch(endpoint, options = {}) {
  const { token, ...fetchOptions } = options;
  const authToken = token || localStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
      ...(fetchOptions.headers || {}),
    },
  });

  return handleResponse(response);
}

// ============ ARTICLES ENDPOINTS ============
export async function getArticles(params = {}, token) {
  const queryString = new URLSearchParams(params).toString();
  return authFetch(`/articles${queryString ? `?${queryString}` : ""}`, { token });
}

export async function getArticleById(id, token) {
  return authFetch(`/articles/${id}`, { token });
}

export async function getArticleBySlug(slug, token) {
  return authFetch(`/articles/slug/${slug}`, { token });
}

export async function createArticle(articleData, token) {
  return authFetch("/articles", {
    method: "POST",
    body: JSON.stringify(articleData),
    token,
  });
}

export async function updateArticle(id, articleData, token) {
  return authFetch(`/articles/${id}`, {
    method: "PUT",
    body: JSON.stringify(articleData),
    token,
  });
}

export async function deleteArticle(id, token) {
  return authFetch(`/articles/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function publishArticle(id, token) {
  return authFetch(`/articles/${id}/publish`, {
    method: "PATCH",
    token,
  });
}

export async function getMyArticles(params = {}, token) {
  const queryString = new URLSearchParams(params).toString();
  return authFetch(`/articles/my-articles${queryString ? `?${queryString}` : ""}`, { token });
}

export async function archiveArticle(id, token) {
  return authFetch(`/articles/${id}/archive`, {
    method: "PATCH",
    token,
  });
}

// ============ USER/PROFILE ENDPOINTS ============
export async function updateProfile(profileData, token) {
  return authFetch("/users/profile", {
    method: "PATCH",
    body: JSON.stringify(profileData),
    token,
  });
}