// frontend/news-mugen/src/components/editor/EditorArticleForm.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { EditorArticleEditor } from "./EditorArticleEditor";
import { ImageUpload } from "../admin/article/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

export function EditorArticleForm({
  initialData,
  onSubmit,
  categories = [],
  tags = [],
  loading,
  error,
  submitLabel = "Simpan Artikel",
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

  const handleTagToggle = (tagId) => {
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
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          Judul <span className="text-red-500">*</span>
        </Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) =>
            setFormData({ ...formData, title: e.target.value })
          }
          required
          placeholder="Masukkan judul artikel..."
        />
      </div>

      {/* Category & Tags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">
            Kategori <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.categoryId}
            onValueChange={(value) =>
              setFormData({ ...formData, categoryId: value })
            }
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Tag</Label>
          <div className="flex flex-wrap gap-2 p-3 border rounded-lg min-h-[44px]">
            {tags.length === 0 ? (
              <span className="text-sm text-gray-400">Belum ada tag</span>
            ) : (
              tags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => handleTagToggle(tag.id)}
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    formData.tagIds.includes(tag.id)
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {tag.name}
                </button>
              ))
            )}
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
      <div className="space-y-2">
        <Label htmlFor="excerpt">
          Ringkasan
          <span className="text-xs text-gray-400 ml-2">(opsional)</span>
        </Label>
        <Textarea
          id="excerpt"
          value={formData.excerpt || ""}
          onChange={(e) =>
            setFormData({ ...formData, excerpt: e.target.value })
          }
          rows={3}
          placeholder="Tulis ringkasan singkat artikel..."
        />
      </div>

      {/* Content */}
      <div className="space-y-2">
        <Label>
          Konten <span className="text-red-500">*</span>
        </Label>
        <EditorArticleEditor
          value={formData.content}
          onChange={(content) => setFormData({ ...formData, content })}
          placeholder="Mulai menulis artikel di sini..."
        />
      </div>

      {/* Featured */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isFeatured"
          checked={formData.isFeatured}
          onChange={(e) =>
            setFormData({ ...formData, isFeatured: e.target.checked })
          }
          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
        />
        <Label htmlFor="isFeatured" className="text-sm cursor-pointer">
          Jadikan artikel unggulan
        </Label>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-4 border-t">
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Menyimpan...
            </>
          ) : (
            submitLabel
          )}
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href="/editor/article">Batal</Link>
        </Button>
      </div>
    </form>
  );
}