export const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BASE_URL = API_URL;
async function request(endpoint, options = {}) {
  const isBrowser = typeof window !== "undefined";
  const token = isBrowser ? localStorage.getItem("token") : null;
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle token expired / tidak valid secara terpusat
  if (res.status === 401 && isBrowser) {
    const isAuthRoute =
      window.location.pathname.startsWith("/login") ||
      window.location.pathname.startsWith("/register");

    if (!isAuthRoute) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return;
    }
  }

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(", ")
      : json.message || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return json;
}

export const apiClient = {
  get: (endpoint, options) => request(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  put: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  patch: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  delete: (endpoint, options) =>
    request(endpoint, { ...options, method: "DELETE" }),
};
