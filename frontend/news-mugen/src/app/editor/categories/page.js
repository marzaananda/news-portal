// frontend/news-mugen/src/app/editor/article/page.js
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { MoreHorizontal, Eye, Pencil, Send, Archive, Trash2, Loader2, Plus } from "lucide-react";

const statusConfig = {
  PUBLISHED: { label: "Terbit", className: "bg-green-100 text-green-700" },
  DRAFT: { label: "Draft", className: "bg-yellow-100 text-yellow-700" },
  ARCHIVED: { label: "Diarsip", className: "bg-gray-100 text-gray-700" },
};

export default function EditorArticlesPage() {
  const router = useRouter();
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
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Artikel Saya</h1>
          <p className="text-sm text-gray-500">
            Kelola artikel yang Anda tulis ({articles.length} artikel)
          </p>
        </div>
        <Link href="/editor/article/create">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Buat Artikel
          </Button>
        </Link>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {articles.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-gray-500">Belum ada artikel</p>
              <Link
                href="/editor/article/create"
                className="text-blue-600 hover:underline text-sm"
              >
                Mulai menulis
              </Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">#</TableHead>
                  <TableHead className="min-w-[180px]">Judul</TableHead>
                  <TableHead className="w-[100px]">Status</TableHead>
                  <TableHead className="w-[80px]">Views</TableHead>
                  <TableHead className="w-[120px]">Dibuat</TableHead>
                  <TableHead className="w-[80px] text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {articles.map((article, index) => {
                  const isLoading = actionLoading[article.id];
                  const status = statusConfig[article.status] || statusConfig.DRAFT;

                  return (
                    <TableRow key={article.id}>
                      <TableCell className="text-sm text-gray-400">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/editor/article/${article.id}`}
                          className="font-medium hover:text-blue-600 transition"
                        >
                          {article.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge className={status.className}>
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {article.views}
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(article.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-right">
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
          )}
        </CardContent>
      </Card>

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
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}