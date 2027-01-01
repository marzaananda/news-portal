// frontend/news-mugen/src/lib/api-client.js
export const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BASE_URL = API_URL;

const PROTECTED_PREFIXES = ["/admin", "/editor", "/user", "/settings"];

// Lock agar request paralel yang sama-sama kena 401 hanya memicu 1x /auth/refresh
let refreshPromise = null;

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

async function request(endpoint, options = {}) {
  const isBrowser = typeof window !== "undefined";
  const {
    _retry = false,
    skipRefresh = false,
    skipAuthRedirect = false,
    ...fetchOptions
  } = options;

  const isFormData = fetchOptions.body instanceof FormData;
  const hasBody = fetchOptions.body !== undefined && fetchOptions.body !== null;

  const headers = {
    ...(hasBody && !isFormData ? { "Content-Type": "application/json" } : {}),
    ...fetchOptions.headers,
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    credentials: "include",
    headers,
  });

  // Auto-refresh saat 401 (kecuali endpoint auth tertentu)
  const isAuthAction =
    endpoint.startsWith("/auth/login") ||
    endpoint.startsWith("/auth/register") ||
    endpoint.startsWith("/auth/refresh") ||
    endpoint.startsWith("/auth/logout");

  if (res.status === 401 && isBrowser && !_retry && !skipRefresh && !isAuthAction) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      return request(endpoint, { ...options, _retry: true });
    }

    // Bersihkan sisa key lama jika masih tertinggal di browser
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (!skipAuthRedirect && isProtectedPath(window.location.pathname)) {
      window.location.replace("/login");
      return null;
    }
  }

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(", ")
      : json.message || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = json;
    throw error;
  }

  return json;
}

export const apiClient = {
  get: (endpoint, options) => request(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "POST",
      ...(body !== undefined
        ? { body: body instanceof FormData ? body : JSON.stringify(body) }
        : {}),
    }),
  put: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "PUT",
      ...(body !== undefined
        ? { body: body instanceof FormData ? body : JSON.stringify(body) }
        : {}),
    }),
  patch: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "PATCH",
      ...(body !== undefined
        ? { body: body instanceof FormData ? body : JSON.stringify(body) }
        : {}),
    }),
  delete: (endpoint, options) =>
    request(endpoint, { ...options, method: "DELETE" }),
};