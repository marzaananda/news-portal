// frontend/news-mugen/src/components/admin/article/ArticleForm.jsx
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

export function ArticleForm({
  initialData,
  categories,
  tags,
  loading,
  error,
  onSubmit,
  submitLabel = "Submit",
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }
    
    if (!formData.content.trim()) {
      toast.error("Content is required");
      return;
    }

    onSubmit({
      ...formData,
      tagIds: selectedTags,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          placeholder="Enter article title..."
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          disabled={loading}
        />
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={formData.categoryId}
          onValueChange={(value) =>
            setFormData({ ...formData, categoryId: value })
          }
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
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
        <Label>Content *</Label>
        <MarkdownEditor
          value={formData.content}
          onChange={(html) => setFormData({ ...formData, content: html })}
          placeholder="Write your article content here..."
          height={500}
          preview={true}
        />
        <p className="text-xs text-muted-foreground">
          Supports Markdown: # Heading, **bold**, *italic*, - list, `code`, [link](url), ![image](url)
        </p>
      </div>

      {/* Excerpt */}
      <div className="space-y-2">
        <Label>Excerpt (Summary)</Label>
        <textarea
          className="w-full min-h-[100px] p-3 border rounded-md bg-background resize-y"
          placeholder="Brief summary of your article..."
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          disabled={loading}
        />
        <p className="text-xs text-muted-foreground">
          {formData.excerpt.length} characters
        </p>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label>Tags</Label>
        <Select
          onValueChange={(value) => {
            if (!selectedTags.includes(value)) {
              setSelectedTags([...selectedTags, value]);
            }
          }}
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select tags..." />
          </SelectTrigger>
          <SelectContent>
            {tags.map((tag) => (
              <SelectItem key={tag.id} value={tag.id}>
                {tag.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-wrap gap-2 mt-2">
          {selectedTags.map((tagId) => {
            const tag = tags.find((t) => t.id === tagId);
            return (
              <div
                key={tagId}
                className="flex items-center gap-1 px-2 py-1 bg-muted rounded-md text-sm"
              >
                {tag?.name || tagId}
                <button
                  type="button"
                  onClick={() =>
                    setSelectedTags(selectedTags.filter((id) => id !== tagId))
                  }
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Image */}
      <div className="space-y-2">
        <Label>Featured Image URL</Label>
        <Input
          placeholder="https://example.com/image.jpg"
          value={formData.featuredImage}
          onChange={(e) =>
            setFormData({ ...formData, featuredImage: e.target.value })
          }
          disabled={loading}
        />
        {formData.featuredImage && (
          <div className="mt-2">
            <img
              src={formData.featuredImage}
              alt="Featured"
              className="max-h-48 rounded-md object-cover"
              onError={(e) => (e.target.style.display = "none")}
            />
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
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}