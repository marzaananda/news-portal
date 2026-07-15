// frontend/news-mugen/src/app/editor/article/[id]/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ArticleDetail } from "@/components/admin/article/ArticleDetail";
import { Loader2 } from "lucide-react";
import AdminArticleDetail from "@/app/admin/articles/[id]/page";

export default function AdminArticleDetail({ params }) {
  const router = useRouter();
  const { token } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [articleId, setArticleId] = useState(null);

  // Unwrap params untuk Next.js 15
  useEffect(() => {
    const unwrapParams = async () => {
      const resolvedParams = await params;
      setArticleId(resolvedParams.id);
    };
    unwrapParams();
  }, [params]);

  useEffect(() => {
    if (articleId) {
      fetchArticle();
    }
  }, [articleId]);

  const fetchArticle = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Artikel tidak ditemukan");
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setArticle(data.data);
    } catch (error) {
      console.error("Failed to fetch article:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}/publish`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        await fetchArticle();
        alert("✅ Artikel berhasil diterbitkan!");
        return;
      }
      alert("❌ Gagal menerbitkan artikel");
    } catch (error) {
      console.error("Publish failed:", error);
      alert("❌ Terjadi kesalahan");
    }
  };

  const handleArchive = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}/archive`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        await fetchArticle();
        alert("✅ Artikel berhasil diarsipkan!");
        return;
      }
      alert("❌ Gagal mengarsipkan artikel");
    } catch (error) {
      console.error("Archive failed:", error);
      alert("❌ Terjadi kesalahan");
    }
  };

  const handleDelete = async () => {
    if (!confirm("⚠️ Apakah Anda yakin ingin menghapus artikel ini? Tindakan ini tidak bisa dibatalkan.")) {
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        router.push("/admin/articles");
        return;
      }
      alert("❌ Gagal menghapus artikel");
    } catch (error) {
      console.error("Delete failed:", error);
      alert("❌ Terjadi kesalahan");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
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
            onClick={() => router.push("/admin/articles")}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Kembali ke Daftar Artikel
          </button>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-6 rounded-lg">
          <h3 className="font-semibold text-lg">Artikel Tidak Ditemukan</h3>
          <p className="mt-1">Artikel yang Anda cari tidak ada atau telah dihapus.</p>
          <button
            onClick={() => router.push("/admin/articles")}
            className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition"
          >
            Kembali ke Daftar Artikel
          </button>
        </div>
      </div>
    );
  }

  return (
    <ArticleDetail
      article={article}
      articleId={articleId}
      onPublish={handlePublish}
      onArchive={handleArchive}
      onDelete={handleDelete}
      backLink="/admin/articles"
    />
  );
}