import { API_URL, handleResponse } from "@/lib/api-client";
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
