// frontend/news-mugen/src/app/editor/article/page.js
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  MoreHorizontal,
  Eye,
  Pencil,
  Send,
  Archive,
  Trash2,
  Loader2,
  Plus,
  FileText,
} from "lucide-react";

const statusConfig = {
  PUBLISHED: {
    label: "Terbit",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  DRAFT: {
    label: "Draft",
    className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  },
  ARCHIVED: {
    label: "Diarsip",
    className: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300",
  },
};

export default function EditorArticlesPage() {
  const { token } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/my/articles`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Failed to fetch articles");

      const data = await res.json();
      setArticles(data.data || []);
    } catch (error) {
      console.error("Failed to fetch articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, id) => {
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      const result = await action(id);
      if (result) await fetchArticles();
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handlePublish = async (id) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}/publish`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.ok;
  };

  const handleArchive = async (id) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}/archive`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.ok;
  };

  const handleDelete = async (id) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.ok;
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await handleAction(handleDelete, deleteTarget);
    setDeleteTarget(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">Artikel Saya</h1>
          <p className="text-xs md:text-sm text-muted-foreground">
            Kelola artikel yang Anda tulis ({articles.length} artikel)
          </p>
        </div>
        <Link href="/editor/article/create" className="w-full sm:w-auto">
          <Button className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            <span className="hidden xs:inline">Buat Artikel</span>
            <span className="xs:hidden">Buat</span>
          </Button>
        </Link>
      </div>

      {/* Mobile Cards View */}
      <div className="block md:hidden space-y-3">
        {articles.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground">Belum ada artikel</p>
            <Link
              href="/editor/article/create"
              className="text-blue-600 hover:underline text-sm inline-block mt-2"
            >
              Mulai menulis
            </Link>
          </div>
        ) : (
          articles.map((article, index) => {
            const isLoading = actionLoading[article.id];
            const status = statusConfig[article.status] || statusConfig.DRAFT;

            return (
              <Card key={article.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/editor/article/${article.id}`}
                        className="font-medium hover:text-blue-600 transition flex-1 min-w-0"
                      >
                        <p className="text-sm truncate">{article.title || "Untitled"}</p>
                      </Link>
                      <Badge className={status.className + " flex-shrink-0"}>
                        {status.label}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>Views: {article.views || 0}</span>
                      <span>•</span>
                      <span>
                        {new Date(article.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t">
                      <Link href={`/editor/article/${article.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full gap-1">
                          <Eye className="w-3 h-3" />
                          <span className="text-xs">Detail</span>
                        </Button>
                      </Link>
                      <Link href={`/editor/article/${article.id}/edit`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full gap-1">
                          <Pencil className="w-3 h-3" />
                          <span className="text-xs">Edit</span>
                        </Button>
                      </Link>
                      {article.status === "DRAFT" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-1 text-green-600"
                          onClick={() => handleAction(handlePublish, article.id)}
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3" />
                          )}
                          <span className="text-xs">Terbit</span>
                        </Button>
                      )}
                      {article.status === "PUBLISHED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-1 text-orange-600"
                          onClick={() => handleAction(handleArchive, article.id)}
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Archive className="w-3 h-3" />
                          )}
                          <span className="text-xs">Arsip</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        <Card className="rounded-md border">
          <CardContent className="p-0">
            {articles.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-muted-foreground">Belum ada artikel</p>
                <Link
                  href="/editor/article/create"
                  className="text-blue-600 hover:underline text-sm"
                >
                  Mulai menulis
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px] text-center">#</TableHead>
                      <TableHead className="min-w-[180px]">Judul</TableHead>
                      <TableHead className="w-[100px] text-center">Status</TableHead>
                      <TableHead className="w-[80px] text-center">Views</TableHead>
                      <TableHead className="w-[120px] text-center">Dibuat</TableHead>
                      <TableHead className="w-[80px] text-center">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {articles.map((article, index) => {
                      const isLoading = actionLoading[article.id];
                      const status = statusConfig[article.status] || statusConfig.DRAFT;

                      return (
                        <TableRow key={article.id}>
                          <TableCell className="text-sm text-muted-foreground text-center">
                            {index + 1}
                          </TableCell>
                          <TableCell>
                            <Link
                              href={`/editor/article/${article.id}`}
                              className="font-medium hover:text-blue-600 transition"
                            >
                              {article.title || "Untitled"}
                            </Link>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={status.className}>
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground text-center">
                            {article.views || 0}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground text-center">
                            {new Date(article.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  {isLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <MoreHorizontal className="w-4 h-4" />
                                  )}
                                  <span className="sr-only">Open menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-[180px]">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                  <Link
                                    href={`/editor/article/${article.id}`}
                                    className="flex items-center gap-2 cursor-pointer"
                                  >
                                    <Eye className="w-4 h-4" />
                                    <span>Lihat Detail</span>
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link
                                    href={`/editor/article/${article.id}/edit`}
                                    className="flex items-center gap-2 cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4" />
                                    <span>Edit</span>
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {article.status === "DRAFT" && (
                                  <DropdownMenuItem
                                    onClick={() => handleAction(handlePublish, article.id)}
                                    className="flex items-center gap-2 cursor-pointer text-green-600"
                                  >
                                    <Send className="w-4 h-4" />
                                    <span>Terbitkan</span>
                                  </DropdownMenuItem>
                                )}
                                {article.status === "PUBLISHED" && (
                                  <DropdownMenuItem
                                    onClick={() => handleAction(handleArchive, article.id)}
                                    className="flex items-center gap-2 cursor-pointer text-orange-600"
                                  >
                                    <Archive className="w-4 h-4" />
                                    <span>Arsipkan</span>
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => setDeleteTarget(article.id)}
                                  className="flex items-center gap-2 cursor-pointer text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span>Hapus</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Artikel?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak bisa dibatalkan. Artikel akan dihapus permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}