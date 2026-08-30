// frontend/news-mugen/src/components/admin/content/ContentForm.jsx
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
import { Switch } from "@/components/ui/switch";
import { CalendarIcon, Loader2, X, Globe, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";

const CONTENT_TYPES = {
  ARTICLE: { label: "Artikel", icon: "📄", description: "Artikel edukasi, opini, analisis" },
  NEWS: { label: "Berita", icon: "📰", description: "Berita faktual, aktual" },
};

// ✅ PASTIKAN ADA EXPORT DEFAULT
export default function ContentForm({
  initialData,
  categories = [],
  tags = [],
  loading = false,
  error = "",
  onSubmit,
  submitLabel = "Simpan",
}) {
  const [formData, setFormData] = useState({
    type: initialData?.type || "ARTICLE",
    title: initialData?.title || "",
    content: initialData?.content || "",
    excerpt: initialData?.excerpt || "",
    categoryId: initialData?.categoryId || "",
    tagIds: initialData?.tagIds || [],
    featuredImage: initialData?.featuredImage || "",
    isFeatured: initialData?.isFeatured || false,
    // News fields
    newsSource: initialData?.newsSource || "",
    newsLocation: initialData?.newsLocation || "",
    newsDate: initialData?.newsDate ? new Date(initialData.newsDate) : new Date(),
    isBreaking: initialData?.isBreaking || false,
    isVerified: initialData?.isVerified || false,
  });

  const [selectedTags, setSelectedTags] = useState(initialData?.tagIds || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isNews = formData.type === "NEWS";

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }
    if (!formData.content.trim()) {
      toast.error("Konten wajib diisi");
      return;
    }
    if (isNews && !formData.newsSource.trim()) {
      toast.error("Sumber berita wajib diisi");
      return;
    }

    setIsSubmitting(true);
    onSubmit({
      ...formData,
      tagIds: selectedTags,
      newsDate: formData.newsDate?.toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Type Selection */}
      <div className="space-y-2">
        <Label className="font-semibold">Jenis Konten</Label>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(CONTENT_TYPES).map(([key, value]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFormData({ ...formData, type: key })}
              className={cn(
                "p-4 border-2 rounded-lg text-center transition-all",
                formData.type === key
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-muted hover:border-muted-foreground/50"
              )}
            >
              <span className="text-3xl block">{value.icon}</span>
              <p className="font-semibold text-sm mt-1">{value.label}</p>
              <p className="text-xs text-muted-foreground">{value.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label className="font-semibold">Judul *</Label>
        <Input
          placeholder="Masukkan judul..."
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
          onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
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

      {/* Conditional: News Fields */}
      {isNews && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border">
          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Sumber Berita *
            </Label>
            <Input
              placeholder="Contoh: detik.com, CNN Indonesia"
              value={formData.newsSource}
              onChange={(e) => setFormData({ ...formData, newsSource: e.target.value })}
              disabled={loading || isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Lokasi Kejadian
            </Label>
            <Input
              placeholder="Contoh: Jakarta, Surabaya"
              value={formData.newsLocation}
              onChange={(e) => setFormData({ ...formData, newsLocation: e.target.value })}
              disabled={loading || isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <Label className="font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Waktu Kejadian
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.newsDate && "text-muted-foreground"
                  )}
                  disabled={loading || isSubmitting}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.newsDate ? (
                    format(formData.newsDate, "PPP", { locale: id })
                  ) : (
                    <span>Pilih tanggal</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.newsDate}
                  onSelect={(date) => setFormData({ ...formData, newsDate: date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <Label className="font-semibold flex items-center gap-2">
                ⚡ Breaking News
              </Label>
              <Switch
                checked={formData.isBreaking}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isBreaking: checked })
                }
                disabled={loading || isSubmitting}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label className="font-semibold flex items-center gap-2">
                ✅ Terverifikasi
              </Label>
              <Switch
                checked={formData.isVerified}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isVerified: checked })
                }
                disabled={loading || isSubmitting}
              />
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="space-y-2">
        <Label className="font-semibold">Konten *</Label>
        <MarkdownEditor
          value={formData.content}
          onChange={(html) => setFormData({ ...formData, content: html })}
          placeholder="Tulis konten di sini... (Gunakan Markdown)"
          height={400}
          preview={true}
        />
      </div>

      {/* Excerpt */}
      <div className="space-y-2">
        <Label className="font-semibold">Ringkasan</Label>
        <textarea
          className="w-full min-h-[80px] p-3 border rounded-md bg-background resize-y focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Ringkasan singkat..."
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
          onValueChange={(value) => {
            if (!selectedTags.includes(value)) {
              setSelectedTags([...selectedTags, value]);
            }
          }}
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
                    onClick={() => setSelectedTags(selectedTags.filter((id) => id !== tagId))}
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
        <Label className="font-semibold">Gambar Utama</Label>
        <Input
          placeholder="https://example.com/image.jpg"
          value={formData.featuredImage}
          onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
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