// frontend/news-mugen/src/service/comment.service.js
import { API_URL, handleResponse } from "@/lib/api-client";

// ============ COMMENTS ENDPOINTS ============

// ✅ GET comments by article (Public)
export async function getCommentsByArticle(articleId, page = 1, limit = 20) {
  const response = await fetch(
    `${API_URL}/articles/${articleId}/comments?page=${page}&limit=${limit}`
  );
  return handleResponse(response);
}

// ✅ POST create comment (Auth Required)
export async function createComment(articleId, content, token, parentId = null) {
  const response = await fetch(`${API_URL}/articles/${articleId}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ content, parentId }),
  });
  return handleResponse(response);
}

// ✅ DELETE comment (Auth Required) - FIX ENDPOINT
export async function deleteComment(commentId, token) {
  // ❌ Sebelumnya: ${API_URL}/my/comments/${commentId}  <- Salah!
  // ✅ Yang benar: ${API_URL}/comments/${commentId}
  const response = await fetch(`${API_URL}/comments/${commentId}`, {
    method: 'DELETE',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return handleResponse(response);
}

// ✅ PUT update comment (Auth Required)
export async function updateComment(commentId, content, token, status = null) {
  const body = { content };
  if (status) body.status = status;
  
  const response = await fetch(`${API_URL}/comments/${commentId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  return handleResponse(response);
}

// ✅ PUT update comment status (Admin Only)
export async function updateCommentStatus(commentId, status, token) {
  const response = await fetch(`${API_URL}/comments/${commentId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
}

// ✅ GET comment by ID (Auth Required for admin)
export async function getCommentById(commentId, token) {
  const response = await fetch(`${API_URL}/comments/${commentId}`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return handleResponse(response);
}

// ✅ GET all comments (Admin Only)
export async function getAllComments(token, params = {}) {
  const queryParams = new URLSearchParams(params).toString();
  const url = `${API_URL}/comments${queryParams ? `?${queryParams}` : ''}`;
  const response = await fetch(url, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return handleResponse(response);
}

// ✅ GET comments stats (Admin Only)
export async function getCommentsStats(token) {
  const response = await fetch(`${API_URL}/comments/stats`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return handleResponse(response);
}

// ✅ GET article comments stats (Public)
export async function getArticleCommentsStats(articleId) {
  const response = await fetch(`${API_URL}/articles/${articleId}/comments/stats`);
  return handleResponse(response);
}