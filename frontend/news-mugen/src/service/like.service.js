import { API_URL, handleResponse } from "@/lib/api-client";

// ============ LIKES ENDPOINTS ============
export async function likeArticle(articleId, token) {
  const response = await fetch(`${API_URL}/likes/articles/${articleId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function unlikeArticle(articleId, token) {
  const response = await fetch(`${API_URL}/likes/articles/${articleId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getLikeStatus(articleId, token) {
  const response = await fetch(`${API_URL}/likes/articles/${articleId}/status`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function getTotalLikes(articleId) {
  const response = await fetch(`${API_URL}/likes/articles/${articleId}/count`);
  return handleResponse(response);
}
