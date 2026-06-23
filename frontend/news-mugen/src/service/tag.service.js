import { API_URL, handleResponse } from "@/lib/api-client";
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
