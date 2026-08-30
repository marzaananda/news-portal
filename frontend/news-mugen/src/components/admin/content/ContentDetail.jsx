// frontend/news-mugen/src/components/admin/contents/ContentDetail.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Calendar, 
  Eye, 
  Tag, 
  FolderOpen, 
  Clock, 
  User, 
  ArrowLeft,
  Pencil,
  Send,
  Archive,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Globe,
  MapPin,
  Zap,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
// ✅ PERBAIKI IMPORT - Gunakan path yang benar
import { ArticleContent } from "@/components/admin/article/ArticleContent";

const statusConfig = {
  DRAFT: {
    label: "Draft",
    icon: AlertCircle,
    className: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  PUBLISHED: {
    label: "Terbit",
    icon: CheckCircle,
    className: "bg-green-100 text-green-700 border-green-200",
  },
  ARCHIVED: {
    label: "Diarsip",
    icon: XCircle,
    className: "bg-gray-100 text-gray-700 border-gray-200",
  },
};

const typeConfig = {
  ARTICLE: {
    label: "📄 Artikel",
    className: "bg-blue-100 text-blue-700 border-blue-200",
  },
  NEWS: {
    label: "📰 Berita",
    className: "bg-red-100 text-red-700 border-red-200",
  },
};

export function ContentDetail({
  content,
  contentId,
  onPublish,
  onArchive,
  onDelete,
  backLink = "/admin/content",
  isDeleting = false,
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  const status = statusConfig[content.status] || statusConfig.DRAFT;
  const StatusIcon = status.icon;
  const type = typeConfig[content.type] || typeConfig.ARTICLE;
  const isNews = content.type === "NEWS";

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    onDelete?.();
    setDeleteDialogOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      {/* Back Button */}
      <Link
        href={backLink}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke daftar konten
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={type.className}>
              {type.label}
            </Badge>
            <Badge className={status.className}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </Badge>
            {content.isFeatured && (
              <Badge variant="outline" className="border-amber-500 text-amber-600">
                ⭐ Unggulan
              </Badge>
            )}
            {isNews && content.isBreaking && (
              <Badge className="bg-red-600 text-white animate-pulse">
                <Zap className="w-3 h-3 mr-1" />
                BREAKING
              </Badge>
            )}
            {isNews && content.isVerified && (
              <Badge className="bg-green-100 text-green-700 border-green-200">
                ✅ Terverifikasi
              </Badge>
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold break-words">
            {content.title}
          </h1>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 flex-shrink-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/admin/content/${contentId}/edit`}>
                  <Button variant="outline" size="sm" className="gap-1">
                    <Pencil className="w-4 h-4" />
                    <span className="hidden sm:inline">Edit</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Edit konten</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {content.status === "DRAFT" && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={onPublish}
                    size="sm"
                    className="gap-1 bg-green-600 hover:bg-green-700"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Terbitkan</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Publikasikan konten</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {content.status === "PUBLISHED" && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={onArchive}
                    size="sm"
                    className="gap-1 bg-orange-600 hover:bg-orange-700"
                  >
                    <Archive className="w-4 h-4" />
                    <span className="hidden sm:inline">Arsipkan</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Arsipkan konten</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {/* Delete Button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleDeleteClick}
                  size="sm"
                  variant="destructive"
                  className="gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Hapus</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Hapus konten permanen</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Meta Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              <span>Penulis</span>
            </div>
            <p className="font-medium mt-1 truncate">
              {content.author?.name || "Unknown"}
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
              {content.category?.name || "-"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Eye className="w-4 h-4" />
              <span>Dilihat</span>
            </div>
            <p className="font-medium mt-1">{content.views}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Dibuat</span>
            </div>
            <p className="font-medium mt-1 text-sm">
              {formatDate(content.createdAt)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* News Additional Info */}
      {isNews && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              Informasi Berita
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {content.newsSource && (
                <div>
                  <p className="text-muted-foreground">Sumber</p>
                  <p className="font-medium">{content.newsSource}</p>
                </div>
              )}
              {content.newsLocation && (
                <div>
                  <p className="text-muted-foreground">Lokasi</p>
                  <p className="font-medium">{content.newsLocation}</p>
                </div>
              )}
              {content.newsDate && (
                <div>
                  <p className="text-muted-foreground">Waktu Kejadian</p>
                  <p className="font-medium">{formatDate(content.newsDate)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tags */}
      {content.tags && content.tags.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4 text-muted-foreground" />
              Tag
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {content.tags.map((t) => (
              <Badge key={t.tag?.id || t.id} variant="secondary" className="text-xs">
                {t.tag?.name || t.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Featured Image */}
      {content.featuredImage && (
        <Card className="overflow-hidden">
          <img
            src={content.featuredImage}
            alt={content.title}
            className="w-full max-h-96 object-cover"
          />
        </Card>
      )}

      {/* Content */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Konten
          </CardTitle>
          <Separator />
        </CardHeader>
        <CardContent>
          {/* ✅ Gunakan ArticleContent dengan path yang benar */}
          <ArticleContent content={content.content} />
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Hapus Konten?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus <strong>"{content?.title}"</strong>?
              <br />
              <span className="text-red-500 text-sm">
                Tindakan ini tidak dapat dibatalkan!
              </span>
              <br />
              <span className="text-sm text-muted-foreground">
                {content?.type === "NEWS" ? "📰 Berita" : "📄 Artikel"} ini akan dihapus permanen.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Menghapus...
                </>
              ) : (
                "Hapus"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}