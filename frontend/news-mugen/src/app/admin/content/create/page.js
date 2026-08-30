// frontend/news-mugen/src/app/admin/content/create/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ContentForm from "@/components/admin/content/ContentForm";

export default function CreateContentPage() {
  const router = useRouter();
  const { token } = useAuth();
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`);
      const data = await res.json();
      setCategories(data.data || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchTags = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags`);
      const data = await res.json();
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

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create content");
      }

      const data = await res.json();
      const contentId = data.data.id;
      const contentType = data.data.type || "ARTICLE";
      
      // ✅ Redirect berdasarkan jenis konten
      if (contentType === "NEWS") {
        router.push(`/admin/content/${contentId}?type=NEWS`);
      } else {
        router.push(`/admin/content/${contentId}?type=ARTICLE`);
      }
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Buat Konten Baru</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pilih jenis konten (Artikel atau Berita)
          </p>
        </div>
        <Link
          href="/admin/content"
          className="text-sm text-muted-foreground hover:text-foreground transition flex items-center gap-1"
        >
          ← Kembali ke daftar
        </Link>
      </div>

      <ContentForm
        categories={categories}
        tags={tags}
        loading={loading}
        error={error}
        onSubmit={handleSubmit}
        submitLabel={loading ? "Menyimpan..." : "Simpan Konten"}
      />
    </div>
  );
}