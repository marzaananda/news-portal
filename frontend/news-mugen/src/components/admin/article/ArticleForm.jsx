// src/components/admin/articles/ArticleForm.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArticleEditor } from "./ArticleEditor";
import { ImageUpload } from "./ImageUpload";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ArticleForm({
  initialData,
  onSubmit,
  categories = [],
  tags = [],
  loading,
  error,
  submitLabel = "Create Article",
}) {
  const [formData, setFormData] = useState(
    initialData || {
      title: "",
      content: "",
      excerpt: "",
      categoryId: "",
      tagIds: [],
      featuredImage: "",
      isFeatured: false,
    }
  );

  const handleTagChange = (tagId) => {
    setFormData((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 text-destructive p-4">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="text-sm font-medium text-foreground">
          Judul <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) =>
            setFormData({ ...formData, title: e.target.value })
          }
          required
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Masukkan judul artikel..."
        />
      </div>

      {/* Category & Tags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Kategori <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.categoryId}
            onChange={(e) =>
              setFormData({ ...formData, categoryId: e.target.value })
            }
            required
            className="w-full rounded-lg border bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Pilih kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Tag</label>
          <div className="flex flex-wrap gap-2 p-3 border rounded-lg">
            {tags.map((tag) => (
              <label
                key={tag.id}
                className={`px-3 py-1 rounded-full text-sm cursor-pointer transition ${formData.tagIds.includes(tag.id)
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
              >
                <input
                  type="checkbox"
                  checked={formData.tagIds.includes(tag.id)}
                  onChange={() => handleTagChange(tag.id)}
                  className="hidden"
                />
                {tag.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Image */}
      <ImageUpload
        value={formData.featuredImage}
        onUpload={(url) => setFormData({ ...formData, featuredImage: url })}
        label="Gambar Unggulan"
      />

      {/* Excerpt */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Ringkasan
          <span className="text-xs text-text-muted-foreground ml-2">(opsional)</span>
        </label>
        <textarea
          value={formData.excerpt}
          onChange={(e) =>
            setFormData({ ...formData, excerpt: e.target.value })
          }
          rows={3}
          className="w-full rounded-lg border bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Tulis ringkasan singkat artikel..."
        />
      </div>

      {/* Content */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Konten <span className="text-red-500">*</span>
        </label>
        <ArticleEditor
          value={formData.content}
          onChange={(content) => setFormData({ ...formData, content })}
          placeholder="Mulai menulis artikel di sini..."
        />
      </div>

      {/* Featured */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.isFeatured}
            onChange={(e) =>
              setFormData({ ...formData, isFeatured: e.target.checked })
            }
            className="h-4 w-4 rounded border-border text-primary focus:ring-ring"
          />
          <span className="text-sm">Jadikan artikel unggulan</span>
        </label>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-4 border-t border-border">
        <Button
          type="submit"
          disabled={loading}
          className="gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitLabel}
        </Button>
        <Button variant="outline" asChild>
          <Link href="/admin/articles">
            Batal
          </Link>
        </Button>
      </div>
    </form>
  );
}