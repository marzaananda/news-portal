// frontend/news-mugen/src/app/admin/articles/page.js
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

export default function AdminArticlesPage() {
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
      console.log("Token exists:", !!token);

      if (!token) {
        console.log("No token, redirecting to login");
        router.push("/login");
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      console.log("Fetching from:", `${API_URL}/articles/admin/all`);

      const res = await fetch(`${API_URL}/articles/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Response status:", res.status);

      if (res.status === 401) {
        console.log("Unauthorized, redirecting to login");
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
      console.log("Articles data:", data);
      setArticles(data.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this article?")) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        setArticles(articles.filter((a) => a.id !== id));
        alert("Article deleted successfully");
      } else {
        alert("Failed to delete article");
      }
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Error deleting article");
    }
  };

  const handlePublish = async (id) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}/publish`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        fetchArticles();
        alert("Article published!");
      } else {
        alert("Failed to publish article");
      }
    } catch (error) {
      console.error("Publish failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center">
        <div className="text-gray-500">Loading articles...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 text-red-700 p-4 rounded">
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Manage Articles</h1>
          <Link
            href="/admin/articles/create"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Create New Article
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No articles yet. Click "Create New Article" to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left">Title</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Views</th>
                  <th className="p-3 text-left">Category</th>
                  <th className="p-3 text-left">Created</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => (
                  <tr key={article.id} className="border-b hover:bg-gray-50 hover:text-black">
                    <td className="p-3">
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="text-blue-400 hover:underline"
                      >
                        {article.title}
                      </Link>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          article.status === "PUBLISHED"
                            ? "bg-green-100 text-green-700"
                            : article.status === "DRAFT"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td className="p-3">{article.views}</td>
                    <td className="p-3">{article.category?.name || "-"}</td>
                    <td className="p-3">
                      {new Date(article.createdAt).toLocaleDateString("id-ID")}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Link
                          href={`/admin/articles/${article.id}/edit`}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </Link>
                        {article.status === "DRAFT" && (
                          <button
                            onClick={() => handlePublish(article.id)}
                            className="text-green-600 hover:text-green-800 text-sm"
                          >
                            Publish
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}
