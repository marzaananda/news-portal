// frontend/news-mugen/src/components/admin/tags/TagsView.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

import TagsHeader from "./TagsHeader";
import TagsTable from "./TagsTable";
import TagsUsageChart from "./TagsUsageChart";
import TagFormDialog from "./TagFormDialog";
import TagDeleteDialog from "./TagDeleteDialog";

import {
  getTagsAdmin,
  getTagsChartData,
  deleteTag,
  createTag,
  updateTag,
} from "@/service/tag.service";

export default function TagsView() {
  const router = useRouter();
  const { token } = useAuth();

  const [tags, setTags] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        router.replace("/login");
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        if (user.role !== "ADMIN") {
          router.replace("/");
          return;
        }
        setIsAdmin(true);
        fetchData();
      } catch {
        router.replace("/login");
      }
    };

    if (token) {
      checkAuth();
    }
  }, [token, router]);

  const fetchData = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Fetch tags untuk table
      const tagsResult = await getTagsAdmin(token);
      let list = tagsResult.data || [];

      list = list.map(tag => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        createdAt: tag.createdAt || new Date().toISOString(),
        articleCount: tag.articleCount || 0,
      }));

      setTags(list);

      const chartResult = await getTagsChartData(6, token);
      const rawData = chartResult?.data || [];   // ← ambil .data dulu
      const chartDataFormatted = rawData.map(item => ({
        month: item.month,
        count: item.count || 0,
      }));

      console.log('📊 Chart Data from API:', chartDataFormatted); // Debug
      setChartData(chartDataFormatted);

    } catch (error) {
      console.error("Failed to fetch data:", error);
      setError(error.message || "Failed to load tags data");
      toast.error(error.message || "Failed to load tags");
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    await fetchData();
  };

  // ============ CRUD HANDLERS ============

  const openAdd = () => {
    setSelected(null);
    setFormOpen(true);
  };

  const openEdit = (tag) => {
    setSelected(tag);
    setFormOpen(true);
  };

  const openDel = (tag) => {
    setSelected(tag);
    setDeleteOpen(true);
  };

  const handleSave = async (payload) => {
    if (!token) {
      setError("Authentication required");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const isEdit = Boolean(payload.id);

      let result;
      if (isEdit) {
        result = await updateTag(payload.id, { name: payload.name }, token);
      } else {
        result = await createTag({ name: payload.name }, token);
      }

      if (result.success) {
        toast.success(isEdit ? "Tag updated successfully!" : "Tag created successfully!");
        await refreshData();
        setFormOpen(false);
      } else {
        throw new Error(result.message || "Failed to save tag");
      }
    } catch (error) {
      console.error("Failed to save tag:", error);
      setError(error.message || "Failed to save tag.");
      toast.error(error.message || "Failed to save tag");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tag) => {
    if (!token) {
      setError("Authentication required");
      return;
    }

    setError(null);

    try {
      const result = await deleteTag(tag.id, token);

      if (result.success) {
        toast.success("Tag deleted successfully!");
        await refreshData();
        setDeleteOpen(false);
      } else {
        throw new Error(result.message || "Failed to delete tag");
      }
    } catch (error) {
      console.error("Failed to delete tag:", error);
      setError(error.message || "Failed to delete tag.");
      toast.error(error.message || "Failed to delete tag");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-muted-foreground text-sm">Loading tags...</div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const totalTags = tags.length;
  const tagsWithArticles = tags.filter(t => (t.articleCount || 0) > 0).length;
  const totalArticles = tags.reduce((acc, t) => acc + (t.articleCount || 0), 0);

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto bg-background">
      <TagsHeader onAdd={openAdd} />

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">Total Tags</p>
          <p className="text-2xl font-bold mt-2">{totalTags}</p>
        </div>
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">Tags Used in Articles</p>
          <p className="text-2xl font-bold mt-2">{tagsWithArticles}</p>
        </div>
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">Total Articles with Tags</p>
          <p className="text-2xl font-bold mt-2">{totalArticles}</p>
        </div>
      </div>

      {/* Tags Table */}
      <div className="bg-background rounded-lg border overflow-hidden">
        <TagsTable
          tags={tags}
          loading={loading}
          onEdit={openEdit}
          onDelete={openDel}
        />
      </div>

      {/* ✅ Chart - Tags Usage (tags yang digunakan di artikel) */}
      <TagsUsageChart data={chartData} />

      {/* Dialogs */}
      <TagFormDialog
        open={formOpen}
        tag={selected}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        saving={saving}
      />

      <TagDeleteDialog
        open={deleteOpen}
        tag={selected}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}