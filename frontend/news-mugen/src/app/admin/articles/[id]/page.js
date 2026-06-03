// frontend/news-mugen/src/app/admin/articles/[id]/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function AdminArticleDetail({ params }) {
  const router = useRouter();
  const { token } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!res.ok) throw new Error("Article not found");
      
      const data = await res.json();
      setArticle(data.data);
    } catch (error) {
      console.error("Failed to fetch article:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}/publish`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.ok) {
        fetchArticle();
        alert("Article published!");
      }
    } catch (error) {
      console.error("Publish failed:", error);
    }
  };

  const handleArchive = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}/archive`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.ok) {
        fetchArticle();
        alert("Article archived!");
      }
    } catch (error) {
      console.error("Archive failed:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.ok) {
        router.push("/admin/articles");
      }
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!article) return <div className="p-6">Article not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{article.title}</h1>
        <Link href="/admin/articles" className="text-gray-600 hover:text-gray-800">
          ← Back
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-4">
          <span className="font-semibold">Status: </span>
          <span className={`px-2 py-1 rounded text-sm ${
            article.status === "PUBLISHED" 
              ? "bg-green-100 text-green-700" 
              : article.status === "DRAFT"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-700"
          }`}>
            {article.status}
          </span>
        </div>

        <div className="mb-4">
          <span className="font-semibold">Category: </span>
          {article.category?.name || "-"}
        </div>

        <div className="mb-4">
          <span className="font-semibold">Tags: </span>
          {article.tags?.map((t) => t.tag?.name).join(", ") || "-"}
        </div>

        <div className="mb-4">
          <span className="font-semibold">Views: </span>
          {article.views}
        </div>

        <div className="mb-4">
          <span className="font-semibold">Created: </span>
          {new Date(article.createdAt).toLocaleString()}
        </div>

        {article.featuredImage && (
          <div className="mb-4">
            <img src={article.featuredImage} alt={article.title} className="max-w-full rounded" />
          </div>
        )}

        <div className="mb-6">
          <span className="font-semibold">Content:</span>
          <div className="mt-2 p-4 bg-gray-50 rounded whitespace-pre-wrap">
            {article.content}
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href={`/admin/articles/${articleId}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Edit Article
          </Link>
          
          {article.status === "DRAFT" && (
            <button
              onClick={handlePublish}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Publish
            </button>
          )}
          
          {article.status === "PUBLISHED" && (
            <button
              onClick={handleArchive}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
            >
              Archive
            </button>
          )}
          
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}