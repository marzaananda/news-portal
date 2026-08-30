// frontend/news-mugen/src/app/admin/content/[id]/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ContentDetail } from "@/components/admin/content/ContentDetail";
import { Loader2 } from "lucide-react";

export default function AdminContentDetail({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contentId, setContentId] = useState(null);

  // Unwrap params
  useEffect(() => {
    const unwrapParams = async () => {
      const resolvedParams = await params;
      setContentId(resolvedParams.id);
    };
    unwrapParams();
  }, [params]);

  useEffect(() => {
    if (contentId) {
      fetchContent();
    }
  }, [contentId]);

  const fetchContent = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${contentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!res.ok) {
        if (res.status === 404) throw new Error("Konten tidak ditemukan");
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setContent(data.data);
    } catch (error) {
      console.error("Failed to fetch content:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${contentId}/publish`,
        { method: "PATCH", headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.ok) {
        await fetchContent();
        alert("✅ Konten berhasil diterbitkan!");
        return;
      }
      alert("❌ Gagal menerbitkan konten");
    } catch (error) {
      console.error("Publish failed:", error);
      alert("❌ Terjadi kesalahan");
    }
  };

  const handleArchive = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${contentId}/archive`,
        { method: "PATCH", headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.ok) {
        await fetchContent();
        alert("✅ Konten berhasil diarsipkan!");
        return;
      }
      alert("❌ Gagal mengarsipkan konten");
    } catch (error) {
      console.error("Archive failed:", error);
      alert("❌ Terjadi kesalahan");
    }
  };

  const handleDelete = async () => {
    if (!confirm("⚠️ Apakah Anda yakin ingin menghapus konten ini? Tindakan ini tidak bisa dibatalkan.")) {
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${contentId}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.ok) {
        router.push("/admin/content");
        return;
      }
      alert("❌ Gagal menghapus konten");
    } catch (error) {
      console.error("Delete failed:", error);
      alert("❌ Terjadi kesalahan");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg">
          <h3 className="font-semibold text-lg">Error</h3>
          <p className="mt-1">{error}</p>
          <button
            onClick={() => router.push("/admin/content")}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Kembali ke Daftar Konten
          </button>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-6 rounded-lg">
          <h3 className="font-semibold text-lg">Konten Tidak Ditemukan</h3>
          <p className="mt-1">Konten yang Anda cari tidak ada atau telah dihapus.</p>
          <button
            onClick={() => router.push("/admin/content")}
            className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition"
          >
            Kembali ke Daftar Konten
          </button>
        </div>
      </div>
    );
  }

  const backLink = "/admin/content";
  const typeLabel = content.type === "NEWS" ? "Berita" : "Artikel";

  return (
    <ContentDetail
      content={content}
      contentId={contentId}
      onPublish={handlePublish}
      onArchive={handleArchive}
      onDelete={handleDelete}
      backLink={backLink}
      typeLabel={typeLabel}
    />
  );
}