// src/service/report.service.js
import { handleResponse } from "@/lib/api-client";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

/**
 * Helper untuk API request dengan autentikasi
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  
  console.log("API Request:", {
    endpoint,
    method: options.method || "GET",
    hasToken: !!token,
    tokenPreview: token ? token.substring(0, 20) + "..." : "null",
  });

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return handleResponse(response);
};

export const reportService = {
  // GET all reports
  getAllReports: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    return apiRequest(`/reports?${query.toString()}`);
  },

  // GET stats
  getReportStats: () => apiRequest("/reports/admin/stats"),

  // GET detail
  getReportById: (id) => apiRequest(`/reports/${id}`),

  // ✅ RESOLVE REPORT - PATCH /reports/:id/resolve
  resolveReport: (id, payload) =>
    apiRequest(`/reports/${id}/resolve`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // ✅ ADD NOTE - POST /reports/:id/notes
  addNote: (id, note) =>
    apiRequest(`/reports/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ note }),
    }),

  // DELETE report
  deleteReport: (id) =>
    apiRequest(`/reports/${id}`, { method: "DELETE" }),

  // CREATE report
  createReport: (payload) =>
    apiRequest("/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // GET categories
  getCategories: () => apiRequest("/report-categories"),

  // EXPORT CSV
  exportReports: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const token = localStorage.getItem("token");
    const res = await fetch(
      `${BASE_URL}/reports/export?${query}`,
      {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      }
    );
    if (!res.ok) throw new Error("Export gagal");
    return res.blob();
  },
};