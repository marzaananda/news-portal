// frontend/news-mugen/src/app/editor/article/[id]/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  getArticleById,
  publishArticle,
  archiveArticle,
  deleteArticle,
} from "@/service/article.service";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  ArrowLeft,
  Pencil,
  Send,
  Archive,
  Trash2,
  Eye,
  Calendar,
  User,
  Tag,
  FolderOpen,
} from "lucide-react";

const statusConfig = {
  PUBLISHED: {
    label: "Terbit",
    className: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
  },
  DRAFT: {
    label: "Draft",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
  },
  ARCHIVED: {
    label: "Diarsip",
    className: "bg-muted text-muted-foreground border-border",
  },
};

export default function EditorArticleDetail({ params }) {
  const router = useRouter();
  const { token } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [articleId, setArticleId] = useState(null);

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
    }
  }, [articleId]);

  const fetchArticle = async () => {
    try {
      const result = await getArticleById(articleId, token);
      setArticle(result.data);
    } catch (error) {
      console.error("Failed to fetch article:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      const result = await publishArticle(articleId, token);
      if (result.success) {
        await fetchArticle();
        alert("✅ Artikel berhasil diterbitkan!");
      }
    } catch (error) {
      alert("❌ Gagal menerbitkan artikel");
    }
  };

  const handleArchive = async () => {
    try {
      const result = await archiveArticle(articleId, token);
      if (result.success) {
        await fetchArticle();
        alert("✅ Artikel berhasil diarsipkan!");
      }
    } catch (error) {
      alert("❌ Gagal mengarsipkan artikel");
    }
  };

  const handleDelete = async () => {
    if (!confirm("⚠️ Apakah Anda yakin ingin menghapus artikel ini? Tindakan ini tidak bisa dibatalkan.")) {
      return;
    }
    try {
      const result = await deleteArticle(articleId, token);
      if (result.success) {
        router.push("/editor/article");
      }
    } catch (error) {
      alert("❌ Gagal menghapus artikel");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg">
          <h3 className="font-semibold text-lg">Error</h3>
          <p className="mt-1">{error || "Artikel tidak ditemukan"}</p>
          <button
            onClick={() => router.push("/editor/article")}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Kembali ke Daftar Artikel
          </button>
        </div>
      </div>
    );
  }

  const status = statusConfig[article.status] || statusConfig.DRAFT;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Back Button */}
      <Link
        href="/editor/article"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke daftar artikel
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold break-words">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={status.className}>{status.label}</Badge>
            {article.isFeatured && (
              <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-300">
                ⭐ Unggulan
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 flex-shrink-0">
          <Link href={`/editor/article/${articleId}/edit`}>
            <Button variant="outline" size="sm" className="gap-1">
              <Pencil className="w-4 h-4" />
              Edit
            </Button>
          </Link>
          {article.status === "DRAFT" && (
            <Button onClick={handlePublish} size="sm" className="gap-1 bg-green-600 hover:bg-green-700">
              <Send className="w-4 h-4" />
              Terbitkan
            </Button>
          )}
          {article.status === "PUBLISHED" && (
            <Button onClick={handleArchive} size="sm" className="gap-1 bg-orange-600 hover:bg-orange-700">
              <Archive className="w-4 h-4" />
              Arsipkan
            </Button>
          )}
          <Button onClick={handleDelete} size="sm" variant="destructive" className="gap-1">
            <Trash2 className="w-4 h-4" />
            Hapus
          </Button>
        </div>
      </div>

      {/* Meta Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              <span>Penulis</span>
            </div>
            <p className="font-medium mt-1 truncate">
              {article.author?.name || "Unknown"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FolderOpen className="w-4 h-4" />
              <span>Kategori</span>
            </div>
            <p className="font-medium mt-1 truncate">
              {article.category?.name || "-"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Eye className="w-4 h-4" />
              <span>Dilihat</span>
            </div>
            <p className="font-medium mt-1">{article.views}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Dibuat</span>
            </div>
            <p className="font-medium mt-1 text-sm">
              {new Date(article.createdAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tags */}
      {article.tags && article.tags.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4 text-muted-foreground" />
              Tag
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {article.tags.map((t) => (
              <Badge key={t.tag?.id || t.id} variant="secondary" className="text-xs">
                {t.tag?.name || t.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Featured Image */}
      {article.featuredImage && (
        <div className="rounded-lg overflow-hidden border border-border">
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full max-h-96 object-cover"
          />
        </div>
      )}

      {/* Content */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Konten Artikel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="prose dark:prose-invert prose-sm max-w-none break-words overflow-hidden"
            style={{
              wordWrap: "break-word",
              overflowWrap: "break-word",
              whiteSpace: "pre-wrap",
            }}
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </CardContent>
      </Card>
    </div>
  );
}