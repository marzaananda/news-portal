// src/service/report.service.js
import { handleResponse } from "@/lib/api-client";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  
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

  // ✅ UPDATE STATUS (PENDING/REVIEWING)
  updateStatus: (id, payload) =>
    apiRequest(`/reports/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // ✅ RESOLVE REPORT (RESOLVED/REJECTED/ESCALATED)
  resolveReport: (id, payload) =>
    apiRequest(`/reports/${id}/resolve`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // ADD NOTE
  addNote: (id, note) =>
    apiRequest(`/reports/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ note }),
    }),

  // DELETE
  deleteReport: (id) =>
    apiRequest(`/reports/${id}`, { method: "DELETE" }),

  // CREATE
  createReport: (payload) =>
    apiRequest("/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // GET categories
  getCategories: () => apiRequest("/report-categories"),

  // EXPORT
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