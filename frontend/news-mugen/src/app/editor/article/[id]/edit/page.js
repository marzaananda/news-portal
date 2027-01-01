// frontend/news-mugen/src/app/admin/articles/[id]/edit/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { getArticleById } from "@/service/article.service";
import { categoryService } from "@/service/category.service";
import { getTags } from "@/service/tag.service";
import { ArticleForm } from "@/components/admin/article/ArticleForm";

export default function EditArticlePage({ params }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [articleId, setArticleId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [initialData, setInitialData] = useState(null);

  useEffect(() => {
    const unwrapParams = async () => {
      const resolvedParams = await params;
      setArticleId(resolvedParams.id);
    };
    unwrapParams();
  }, [params]);

  useEffect(() => {
    if (articleId) {
      fetchArticle(articleId);
      fetchCategories();
      fetchTags();
    }
  }, [articleId]);

  const fetchArticle = async (id) => {
    setFetching(true);
    setFetchError("");
    try {
      const data = await getArticleById(id);
      const article = data.data;
      if (!article) throw new Error("Article not found");

      setInitialData({
        title: article.title || "",
        content: article.content || "",
        excerpt: article.excerpt || "",
        categoryId: article.categoryId || "",
        tagIds:
          article.tags?.map((t) => t.tag?.id || t.id).filter(Boolean) || [],
        featuredImage: article.featuredImage || "",
        isFeatured: article.isFeatured || false,
      });
    } catch (error) {
      setFetchError(error.message || "Article not found");
    } finally {
      setFetching(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data.data || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchTags = async () => {
    try {
      const data = await getTags();
      setTags(data.data || []);
    } catch (error) {
      console.error("Failed to fetch tags:", error);
    }
  };

  const handleSubmit = async (formData) => {
    setLoading(true);
    setSubmitError("");

    try {
      // Tetap pakai PUT agar cocok dengan method di kode awal
      // (ubah ke updateArticle jika endpoint backend memakai PATCH)
      await apiClient.put(`/articles/${articleId}`, formData);
      router.push(`/admin/articles/${articleId}`);
    } catch (error) {
      setSubmitError(error.message || "Failed to update article");
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-gray-500">Loading article...</div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          Error: {fetchError}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Edit Artikel</h1>
        <Link
          href={`/admin/articles/${articleId}`}
          className="text-gray-600 hover:text-gray-800"
        >
          ← Kembali ke Detail
        </Link>
      </div>

      <ArticleForm
        initialData={initialData}
        categories={categories}
        tags={tags}
        loading={loading}
        error={submitError}
        onSubmit={handleSubmit}
        submitLabel={loading ? "Menyimpan..." : "Simpan Perubahan"}
      />
    </div>
  );
}