import { API_URL, handleResponse } from "@/lib/api-client";
// ============ ARTICLES ENDPOINTS ============
export async function getArticles(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const url = `${API_URL}/articles${queryString ? `?${queryString}` : ''}`;
  const response = await fetch(url);
  return handleResponse(response);
}

export async function getArticleById(id) {
  const response = await fetch(`${API_URL}/articles/${id}`);
  return handleResponse(response);
}

export async function getArticleBySlug(slug) {
  const response = await fetch(`${API_URL}/articles/slug/${slug}`);
  return handleResponse(response);
}

export async function createArticle(articleData, token) {
  const response = await fetch(`${API_URL}/articles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(articleData),
  });
  return handleResponse(response);
}

export async function updateArticle(id, articleData, token) {
  const response = await fetch(`${API_URL}/articles/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(articleData),
  });
  return handleResponse(response);
}

export async function updateProfile(profileData, token) {
  const response = await fetch(`${API_URL}/users/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });
  return handleResponse(response);
}

export async function deleteArticle(id, token) {
  const response = await fetch(`${API_URL}/articles/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function publishArticle(id, token) {
  const response = await fetch(`${API_URL}/articles/${id}/publish`, {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}
