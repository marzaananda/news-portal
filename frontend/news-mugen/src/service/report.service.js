// src/service/report.service.js
// Disesuaikan dengan backend NestJS report.service.ts

import { API_URL } from "@/lib/api-client";

export const reportService = {
  /**
   * GET /report?page=&limit=&status=&priority=&categoryId=
   * Response: { success, data: Report[], meta: { page, limit, total, pages } }
   */
  getAllReports: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.append(k, v);
    });
    return API_URL(`/report?${query.toString()}`);
  },

  /**
   * GET /report/stats
   * Response: { success, data: { total, pending, reviewing, resolved, urgent, byCategory[] } }
   */
  getReportStats: () => API_URL("/report/stats"),

  /**
   * GET /report/:id
   * Response: { success, data: Report (dengan relasi lengkap) }
   */
  getReportById: (id) => API_URL(`/report/${id}`),

  /**
   * PATCH /report/:id
   * Body: { status, adminNote, action }
   * action: 'BAN_USER' | 'DELETE_CONTENT' | 'WARNING' | 'NO_ACTION'
   * Response: { success, message, data: Report }
   */
  resolveReport: (id, payload) =>
    API_URL(`/report/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  /**
   * POST /report/:id/note
   * Body: { note }
   * Response: { success, message }
   */
  addNote: (id, note) =>
    API_URL(`/report/${id}/note`, {
      method: "POST",
      body: JSON.stringify({ note }),
    }),

  /**
   * DELETE /report/:id  (jika ada endpoint-nya di controller)
   */
  deleteReport: (id) =>
    API_URL(`/report/${id}`, { method: "DELETE" }),

  /**
   * Export CSV — fetch manual karena perlu Blob
   */
  exportReports: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/report/export?${query}`,
      {
        headers: {
          ...(auth.accessToken && { Authorization: `Bearer ${auth.accessToken}` }),
        },
      }
    );
    if (!res.ok) throw new Error("Export gagal");
    return res.blob();
  },
};