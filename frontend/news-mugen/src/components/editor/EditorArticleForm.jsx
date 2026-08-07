// frontend/news-mugen/src/components/editor/EditorArticleForm.jsx
"use client";

import { useState } from "react";
import { MarkdownEditor } from "@/components/editor/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";

export function EditorArticleForm({
  initialData,
  categories = [],
  tags = [],
  loading = false,
  error = "",
  onSubmit,
  submitLabel = "Simpan Artikel",
}) {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    content: initialData?.content || "",
    excerpt: initialData?.excerpt || "",
    categoryId: initialData?.categoryId || "",
    tagIds: initialData?.tagIds || [],
    featuredImage: initialData?.featuredImage || "",
    isFeatured: initialData?.isFeatured || false,
  });

  const [selectedTags, setSelectedTags] = useState(initialData?.tagIds || []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // ✅ Validasi
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }
    
    if (!formData.content.trim()) {
      toast.error("Content is required");
      return;
    }

    setIsSubmitting(true);
    onSubmit({
      ...formData,
      tagIds: selectedTags,
    });
  };

  const handleTagSelect = (value) => {
    if (!selectedTags.includes(value)) {
      setSelectedTags([...selectedTags, value]);
    }
  };

  const handleTagRemove = (tagId) => {
    setSelectedTags(selectedTags.filter((id) => id !== tagId));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title" className="font-semibold">
          Judul Artikel *
        </Label>
        <Input
          id="title"
          placeholder="Masukkan judul artikel..."
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          disabled={loading || isSubmitting}
          className="text-lg"
        />
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label className="font-semibold">Kategori</Label>
        <Select
          value={formData.categoryId}
          onValueChange={(value) =>
            setFormData({ ...formData, categoryId: value })
          }
          disabled={loading || isSubmitting}
        >
          <SelectTrigger>
            <SelectValue placeholder="Pilih kategori..." />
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

      {/* ✅ Content - Markdown Editor */}
      <div className="space-y-2">
        <Label className="font-semibold">Konten *</Label>
        <MarkdownEditor
          value={formData.content}
          onChange={(html) => setFormData({ ...formData, content: html })}
          placeholder="Tulis artikel di sini... (Gunakan Markdown)"
          height={500}
          preview={true}
        />
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>Shortcut: </span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded">#</kbd>
          <span>Heading</span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded">**</kbd>
          <span>Bold</span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded">*</kbd>
          <span>Italic</span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded">-</kbd>
          <span>List</span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded">[link](url)</kbd>
          <span>Link</span>
        </div>
      </div>

      {/* Excerpt */}
      <div className="space-y-2">
        <Label className="font-semibold">Ringkasan (Excerpt)</Label>
        <textarea
          className="w-full min-h-[100px] p-3 border rounded-md bg-background resize-y focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Ringkasan singkat artikel..."
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          disabled={loading || isSubmitting}
        />
        <p className="text-xs text-muted-foreground">
          {formData.excerpt.length} karakter
        </p>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label className="font-semibold">Tag</Label>
        <Select
          onValueChange={handleTagSelect}
          disabled={loading || isSubmitting}
        >
          <SelectTrigger>
            <SelectValue placeholder="Pilih tag..." />
          </SelectTrigger>
          <SelectContent>
            {tags.map((tag) => (
              <SelectItem key={tag.id} value={tag.id}>
                {tag.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {selectedTags.map((tagId) => {
              const tag = tags.find((t) => t.id === tagId);
              return (
                <div
                  key={tagId}
                  className="flex items-center gap-1 px-3 py-1 bg-muted rounded-full text-sm"
                >
                  {tag?.name || tagId}
                  <button
                    type="button"
                    onClick={() => handleTagRemove(tagId)}
                    className="text-muted-foreground hover:text-foreground transition"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Featured Image */}
      <div className="space-y-2">
        <Label className="font-semibold">Gambar Utama (URL)</Label>
        <Input
          placeholder="https://example.com/image.jpg"
          value={formData.featuredImage}
          onChange={(e) =>
            setFormData({ ...formData, featuredImage: e.target.value })
          }
          disabled={loading || isSubmitting}
        />
        {formData.featuredImage && (
          <div className="mt-2 relative group">
            <img
              src={formData.featuredImage}
              alt="Featured"
              className="max-h-48 rounded-md object-cover border"
              onError={(e) => (e.target.style.display = "none")}
            />
            <button
              type="button"
              onClick={() => setFormData({ ...formData, featuredImage: "" })}
              className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Submit */}
      <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={() => window.history.back()}
          disabled={loading || isSubmitting}
        >
          Batal
        </Button>
        <Button 
          type="submit" 
          disabled={loading || isSubmitting || !formData.title.trim() || !formData.content.trim()}
          className="min-w-[150px]"
        >
          {loading || isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {loading ? "Menyimpan..." : "Memproses..."}
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}