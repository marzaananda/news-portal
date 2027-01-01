// frontend/news-mugen/src/app/admin/articles/create/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createArticle } from "@/service/article.service";
import { categoryService } from "@/service/category.service";
import { getTags } from "@/service/tag.service";
import { ArticleForm } from "@/components/admin/article/ArticleForm";

export default function CreateArticlePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    fetchCategories();
    fetchTags();
  }, []);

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
    setError("");

    try {
      const data = await createArticle(formData);
      router.push(`/admin/articles/${data.data.id}`);
    } catch (error) {
      setError(error.message || "Failed to create article");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Buat Artikel Baru</h1>
        <Link
          href="/admin/articles"
          className="text-gray-600 hover:text-gray-800"
        >
          ← Kembali
        </Link>
      </div>

      <ArticleForm
        categories={categories}
        tags={tags}
        loading={loading}
        error={error}
        onSubmit={handleSubmit}
        submitLabel={loading ? "Menyimpan..." : "Simpan Artikel"}
      />
    </div>
  );
}