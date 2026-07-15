// src/components/admin/articles/ArticleDetail.jsx
"use client";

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
  AlertCircle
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
import { Separator } from "@/components/ui/separator";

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

export function ArticleDetail({
  article,
  articleId,
  onPublish,
  onArchive,
  onDelete,
  backLink = "/admin/articles",
}) {
  const status = statusConfig[article.status] || statusConfig.DRAFT;
  const StatusIcon = status.icon;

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

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      {/* Back Button */}
      <Link
        href={backLink}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition"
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
            <Badge className={status.className}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </Badge>
            {article.isFeatured && (
              <Badge variant="outline" className="border-amber-500 text-amber-600">
                ⭐ Unggulan
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 flex-shrink-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/admin/articles/${articleId}/edit`}>
                  <Button variant="outline" size="sm" className="gap-1">
                    <Pencil className="w-4 h-4" />
                    <span className="hidden sm:inline">Edit</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Edit artikel</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {article.status === "DRAFT" && (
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
                <TooltipContent>Publikasikan artikel</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {article.status === "PUBLISHED" && (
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
                <TooltipContent>Arsipkan artikel</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={onDelete}
                  size="sm"
                  variant="destructive"
                  className="gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Hapus</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Hapus artikel permanen</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Meta Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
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
            <div className="flex items-center gap-2 text-sm text-gray-500">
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
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Eye className="w-4 h-4" />
              <span>Dilihat</span>
            </div>
            <p className="font-medium mt-1">{article.views}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              <span>Dibuat</span>
            </div>
            <p className="font-medium mt-1 text-sm">
              {formatDate(article.createdAt)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tags */}
      {article.tags && article.tags.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4 text-gray-400" />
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
        <Card className="overflow-hidden">
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full max-h-96 object-cover"
          />
        </Card>
      )}

      {/* Content */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-500">
            Konten Artikel
          </CardTitle>
          <Separator />
        </CardHeader>
        <CardContent>
          <div
            className="prose prose-sm max-w-none break-words overflow-hidden"
            style={{
              wordWrap: "break-word",
              overflowWrap: "break-word",
              whiteSpace: "pre-wrap",
            }}
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </CardContent>
      </Card>

      {/* Timeline (Jika ada history) */}
      {article.history && article.history.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-500">
              Riwayat Perubahan
            </CardTitle>
            <Separator />
          </CardHeader>
          <CardContent className="space-y-2">
            {article.history.slice(0, 5).map((h, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                <div>
                  <p className="text-gray-700">{h.action}</p>
                  <p className="text-xs text-gray-400">
                    {formatDate(h.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}