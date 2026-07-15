// src/components/admin/articles/ArticleTable.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Eye, MoreHorizontal, Pencil, Trash2, Send, Archive, Loader2 } from "lucide-react";

const statusStyles = {
  PUBLISHED:
    "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",

  DRAFT:
    "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",

  ARCHIVED:
    "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
};

const statusLabels = {
  PUBLISHED: "Terbit",
  DRAFT: "Draft",
  ARCHIVED: "Diarsip",
};

export function ArticleTable({
  articles,
  loading,
  onPublish,
  onArchive,
  onDelete,
}) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  const handleAction = async (action, id) => {
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await action(id);
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await handleAction(onDelete, deleteTarget);
    setDeleteTarget(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-muted/30">
        <div className="text-4xl mb-3">📝</div>
        <p className="text-sm text-muted-foreground">Belum ada artikel</p>
        <p className="text-sm text-muted-foreground">Klik "Buat Artikel" untuk mulai menulis</p>
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted hover:bg-muted">
              <TableHead className="w-[40px]">#</TableHead>
              <TableHead className="min-w-[200px]">Judul</TableHead>
              <TableHead className="w-[120px]">Status</TableHead>
              <TableHead className="w-[100px]">Views</TableHead>
              <TableHead className="w-[150px]">Kategori</TableHead>
              <TableHead className="w-[130px]">Dibuat</TableHead>
              <TableHead className="w-[80px] text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article, index) => {
              const isLoading = actionLoading[article.id];

              return (
                <TableRow key={article.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="text-sm text-muted-foreground">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/articles/${article.id}`}
                      className="font-medium hover:text-primary transition-colors"
                    >
                      {article.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={statusStyles[article.status] || "bg-gray-100"}
                    >
                      {statusLabels[article.status] || article.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {article.views}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {article.category?.name || "-"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(article.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={isLoading}
                        >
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
                            href={`/admin/articles/${article.id}`}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Lihat Detail</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/admin/articles/${article.id}/edit`}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                            <span>Edit</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {article.status === "DRAFT" && (
                          <DropdownMenuItem
                            onClick={() => handleAction(onPublish, article.id)}
                            className="flex items-center gap-2 cursor-pointer text-green-600"
                          >
                            <Send className="w-4 h-4" />
                            <span>Terbitkan</span>
                          </DropdownMenuItem>
                        )}
                        {article.status === "PUBLISHED" && (
                          <DropdownMenuItem
                            onClick={() => handleAction(onArchive, article.id)}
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Artikel?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak bisa dibatalkan. Artikel akan dihapus permanen
              dari database.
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
    </>
  );
}