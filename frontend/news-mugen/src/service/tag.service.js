// frontend/news-mugen/src/service/tag.service.js

import { API_URL, handleResponse } from "@/lib/api-client";

// ============ TAGS ENDPOINTS ============

// GET all tags - Public (tanpa auth)
export async function getTags() {
  const response = await fetch(`${API_URL}/tags/public`);
  return handleResponse(response);
}

// GET tags dengan token (untuk admin/editor)
export async function getTagsAdmin(token) {
  const response = await fetch(`${API_URL}/tags`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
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

export async function updateTag(id, tagData, token) {
  const response = await fetch(`${API_URL}/tags/${id}`, {
    method: 'PUT',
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
    headers: { 
      'Authorization': `Bearer ${token}`,
    },
  });
  return handleResponse(response);
}

// ✅ GET tags chart data (tags used in articles)
export async function getTagsChartData(months = 6, token) {
  const response = await fetch(`${API_URL}/tags/chart-data?months=${months}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  return handleResponse(response);
}