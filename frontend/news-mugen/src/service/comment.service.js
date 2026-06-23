import { API_URL, handleResponse } from "@/lib/api-client";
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
