// frontend/news-mugen/src/app/admin/articles/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ArticleTable } from "@/components/admin/article/ArticleTable";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function AdminArticlesPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      const res = await fetch(`${API_URL}/articles/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `HTTP ${res.status}`);
      }

      const data = await res.json();
      setArticles(data.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (id) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}/publish`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        await fetchArticles();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Publish failed:", error);
      return false;
    }
  };

  const handleArchive = async (id) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}/archive`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        await fetchArticles();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Archive failed:", error);
      return false;
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        await fetchArticles();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Delete failed:", error);
      return false;
    }
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          Error: {error}
          <button
            onClick={fetchArticles}
            className="ml-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Artikel</h1>
          <p className="text-sm text-gray-500">
            Kelola semua artikel yang ada di portal berita
          </p>
        </div>
        <Link href="/admin/articles/create">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Buat Artikel
          </Button>
        </Link>
      </div>

      {/* Table */}
      <ArticleTable
        articles={articles}
        loading={loading}
        onPublish={handlePublish}
        onArchive={handleArchive}
        onDelete={handleDelete}
      />
    </div>
  );
}