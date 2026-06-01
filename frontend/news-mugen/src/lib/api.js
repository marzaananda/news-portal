// src/lib/api.js

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

// Helper untuk handle response
async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

// ============ AUTH ENDPOINTS ============
export async function register(userData) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData), // sekarang include username
  });
  return handleResponse(response);
}

export async function login(credentials) {
  // Pastikan data dikirim dengan benar
    console.log('Sending login request:', credentials); // TAMBAHKAN

  const loginData = {
    emailOrUsername: credentials.emailOrUsername, // Bisa "user@email.com" atau "username"
    password: credentials.password
  };
  
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(loginData),
  });
    console.log('Response status:', response.status); // TAMBAHKAN
  console.log('Response headers:', response.headers); // TAMBAHKAN
  return handleResponse(response);
}

export async function getProfile(token) {
  const response = await fetch(`${API_URL}/profile`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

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

// ============ CATEGORIES ENDPOINTS ============
export async function getCategories() {
  const response = await fetch(`${API_URL}/categories`);
  return handleResponse(response);
}

export async function getCategoryById(id) {
  const response = await fetch(`${API_URL}/categories/${id}`);
  return handleResponse(response);
}

export async function getCategoryBySlug(slug) {
  const response = await fetch(`${API_URL}/categories/slug/${slug}`);
  return handleResponse(response);
}

export async function createCategory(categoryData, token) {
  const response = await fetch(`${API_URL}/categories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(categoryData),
  });
  return handleResponse(response);
}

export async function updateCategory(id, categoryData, token) {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(categoryData),
  });
  return handleResponse(response);
}

export async function deleteCategory(id, token) {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

// ============ TAGS ENDPOINTS ============
export async function getTags() {
  const response = await fetch(`${API_URL}/tags`);
  return handleResponse(response);
}

export async function getTagById(id) {
  const response = await fetch(`${API_URL}/tags/${id}`);
  return handleResponse(response);
}

export async function createTag(tagData, token) {
  const response = await fetch(`${API_URL}/tags`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(tagData),
  });
  return handleResponse(response);
}

export async function deleteTag(id, token) {
  const response = await fetch(`${API_URL}/tags/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

// ============ COMMENTS ENDPOINTS ============
export async function getCommentsByArticle(articleId, page = 1, limit = 20) {
  const response = await fetch(`${API_URL}/articles/${articleId}/comments?page=${page}&limit=${limit}`);
  return handleResponse(response);
}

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

export async function deleteComment(commentId, token) {
  const response = await fetch(`${API_URL}/my/comments/${commentId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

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

// ============ USER ENDPOINTS ============
export async function getAllUsers(token) {
  const response = await fetch(`${API_URL}/users`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  return handleResponse(response);
}

export async function updateUserRole(userId, role, token) {
  const response = await fetch(`${API_URL}/users/${userId}/role`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ role }),
  });
  return handleResponse(response);
}