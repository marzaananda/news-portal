// frontend/news-mugen/src/app/admin/articles/[id]/edit/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ContentForm from "@/components/admin/content/ContentForm";
export default function EditArticlePage({ params }) {
  const router = useRouter();
  const { token, user } = useAuth(); // ✅ Ambil user juga untuk debug
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [articleId, setArticleId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [initialData, setInitialData] = useState(null);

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
      fetchCategories();
      fetchTags();
    }
  }, [articleId]);

  const fetchArticle = async () => {
    // ✅ Cek token sebelum fetch
    if (!token) {
      setError("Authentication required. Please login again.");
      setFetching(false);
      return;
    }

    try {
      console.log("🔍 Fetching article with token:", token.substring(0, 20) + "...");
      
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      // ✅ Handle 401 dengan lebih baik
      if (res.status === 401) {
        // Token expired atau invalid
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
        return;
      }
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Content not found");
      }
      
      const data = await res.json();
      const article = data.data;
      
      setInitialData({
        type: article.type || "ARTICLE",
        title: article.title || "",
        content: article.content || "",
        excerpt: article.excerpt || "",
        categoryId: article.categoryId || "",
        tagIds: article.tags?.map((t) => t.tag?.id || t.id).filter(Boolean) || [],
        featuredImage: article.featuredImage || "",
        isFeatured: article.isFeatured || false,
        // News fields
        newsSource: article.newsSource || "",
        newsLocation: article.newsLocation || "",
        newsDate: article.newsDate || null,
        isBreaking: article.isBreaking || false,
        isVerified: article.isVerified || false,
      });
    } catch (error) {
      console.error("Fetch article error:", error);
      setError(error.message);
    } finally {
      setFetching(false);
    }
  };

  const fetchCategories = async () => {
    try {
      // ✅ Categories bisa public, tapi tetap kirim token jika ada
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, { headers });
      const data = await res.json();
      setCategories(data.data || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchTags = async () => {
    try {
      // ✅ Tags bisa public, tapi tetap kirim token jika ada
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags`, { headers });
      const data = await res.json();
      setTags(data.data || []);
    } catch (error) {
      console.error("Failed to fetch tags:", error);
    }
  };

  const handleSubmit = async (formData) => {
    // ✅ Cek token sebelum submit
    if (!token) {
      setError("Authentication required. Please login again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (!formData.content || formData.content.trim() === "") {
        setError("Content is required");
        setLoading(false);
        return;
      }

      console.log("📤 Updating article with token:", token.substring(0, 20) + "...");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${articleId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      // ✅ Handle 401 dengan lebih baik
      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update content");
      }

      // ✅ Redirect berdasarkan jenis konten
      const contentType = formData.type || "ARTICLE";
      if (contentType === "NEWS") {
        router.push(`/admin/news/${articleId}`);
      } else {
        router.push(`/admin/articles/${articleId}`);
      }
    } catch (error) {
      console.error("Update error:", error);
      setError(error.message);
      setLoading(false);
    }
  };

  // ✅ Cek autentikasi sebelum render
  if (!token && !fetching) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-6 rounded-lg">
          <h3 className="font-semibold text-lg">Session Expired</h3>
          <p className="mt-1">Your session has expired. Please login again.</p>
          <button
            onClick={() => router.push("/login")}
            className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (fetching) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-muted-foreground">Loading content...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p className="font-semibold">Error</p>
          <p className="mt-1">{error}</p>
          <button
            onClick={() => router.push("/admin/content")}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Back to Content
          </button>
        </div>
      </div>
    );
  }

  const contentType = initialData?.type === "NEWS" ? "Berita" : "Artikel";

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Edit {contentType}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Perbarui konten {contentType.toLowerCase()} Anda
          </p>
        </div>
        <Link
          href={`/admin/${initialData?.type === "NEWS" ? "news" : "articles"}/${articleId}`}
          className="text-sm text-muted-foreground hover:text-foreground transition flex items-center gap-1"
        >
          ← Kembali ke Detail
        </Link>
      </div>

      <ContentForm
        initialData={initialData}
        categories={categories}
        tags={tags}
        loading={loading}
        error={error}
        onSubmit={handleSubmit}
        submitLabel={loading ? "Menyimpan..." : "Simpan Perubahan"}
      />
    </div>
  );
}