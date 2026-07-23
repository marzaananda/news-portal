// frontend/news-mugen/src/lib/api-client.js
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export async function handleResponse(response) {
  // Handle response
  if (!response.ok) {
    let errorMessage = 'Something went wrong';
    
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch (e) {
      // If response is not JSON
      errorMessage = response.statusText || errorMessage;
    }
    
    throw new Error(errorMessage);
  }
  
  // If status 204 (No Content)
  if (response.status === 204) {
    return { success: true };
  }
  
  const data = await response.json();
  return data;
}