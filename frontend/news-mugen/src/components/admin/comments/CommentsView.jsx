// src/components/admin/comments/CommentsView.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

import CommentsHeader from "./CommentsHeader";
import CommentsStats from "./CommentsStats";
import CommentsFilters from "./CommentsFilters";
import CommentsTable from "./CommentsTable";
import CommentsPagination from "./CommentsPagination";
import CommentViewDialog from "./CommentViewDialog";
import CommentStatusDialog from "./CommentStatusDialog";
import CommentDeleteDialog from "./CommentDeleteDialog";

export default function CommentsView() {
  const { token } = useAuth();

  const [comments, setComments]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState("");
  const [statusFilter, setStatusFilter]   = useState("all");
  const [pagination, setPagination]       = useState({
    page: 1, limit: 10, total: 0, totalPages: 0,
  });

  const [selectedComment, setSelectedComment] = useState(null);
  const [viewDialogOpen, setViewDialogOpen]   = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus]             = useState("");

  const fetchComments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(search && { search }),
        ...(statusFilter !== "all" && { status: statusFilter }),
      });

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/comments?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch comments");

      const json = await res.json();
      setComments(json.data || []);
      if (json.pagination) {
        setPagination(prev => ({
          ...prev,
          total: json.pagination.total,
          totalPages: json.pagination.totalPages,
        }));
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load comments");
    } finally {
      setLoading(false);
    }
  }, [token, search, statusFilter, pagination.page, pagination.limit]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const handlePageChange  = (page) => setPagination(prev => ({ ...prev, page }));

  const handleStatusChange = async (commentId, status) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );
      if (!res.ok) throw new Error("Failed to update status");
      toast.success(`Comment ${status.toLowerCase()} successfully`);
      fetchComments();
      setStatusDialogOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Failed to delete comment");
      toast.success("Comment deleted successfully");
      fetchComments();
      setDeleteDialogOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete comment");
    }
  };

  const openView = (comment) => { setSelectedComment(comment); setViewDialogOpen(true); };
  const openStatus = (comment) => { setSelectedComment(comment); setNewStatus(comment.status); setStatusDialogOpen(true); };
  const openDelete = (comment) => { setSelectedComment(comment); setDeleteDialogOpen(true); };

  return (
    <div className="space-y-4 md:space-y-6">
      <CommentsHeader total={pagination.total} />

      <CommentsStats comments={comments} />

      <div className="bg-background rounded-lg border overflow-hidden">
        <CommentsFilters
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onRefresh={fetchComments}
        />

        <CommentsTable
          comments={comments}
          loading={loading}
          onView={openView}
          onChangeStatus={openStatus}
          onDelete={openDelete}
        />

        <CommentsPagination
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>

      <CommentViewDialog
        open={viewDialogOpen}
        comment={selectedComment}
        onClose={() => setViewDialogOpen(false)}
      />

      <CommentStatusDialog
        open={statusDialogOpen}
        comment={selectedComment}
        newStatus={newStatus}
        onStatusChange={setNewStatus}
        onConfirm={() => handleStatusChange(selectedComment?.id, newStatus)}
        onClose={() => setStatusDialogOpen(false)}
      />

      <CommentDeleteDialog
        open={deleteDialogOpen}
        comment={selectedComment}
        onConfirm={() => handleDelete(selectedComment?.id)}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}