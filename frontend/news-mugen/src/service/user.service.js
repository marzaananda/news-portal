import { API_URL, handleResponse } from "@/lib/api-client";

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