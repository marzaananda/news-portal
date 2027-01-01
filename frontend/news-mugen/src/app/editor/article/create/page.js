// frontend/news-mugen/src/app/editor/article/create/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createArticle } from "@/service/article.service";
import { categoryService } from "@/service/category.service";
import { getTags } from "@/service/tag.service";
import { EditorArticleForm } from "@/components/editor/EditorArticleForm";

export default function EditorCreateArticlePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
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
      if (!formData.content || formData.content.trim() === "") {
        setError("Content is required");
        setLoading(false);
        return;
      }

      const result = await createArticle(formData);
      router.push(`/editor/article/${result.data.id}`);
    } catch (error) {
      console.error("Create article error:", error);
      setError(error.message || "Failed to create article");
      setLoading(false);
    }
  };

  if (!isMounted) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="h-12 bg-muted rounded" />
          <div className="h-96 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Buat Artikel Baru</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tulis artikel menggunakan Markdown
          </p>
        </div>
      </div>

      <EditorArticleForm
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