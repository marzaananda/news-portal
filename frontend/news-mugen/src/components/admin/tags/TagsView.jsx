"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TagsHeader from "./TagsHeader";
import TagsTable from "./TagsTable";
import TagsUsageChart from "./TagsUsageChart";
import TagFormDialog from "./TagFormDialog";
import TagDeleteDialog from "./TagDeleteDialog";

// Bangun chart data dari array tags — grouping per bulan createdAt
function buildChartData(tags) {
  const monthMap = {};
  tags.forEach((tag) => {
    const date = new Date(tag.createdAt);
    if (isNaN(date)) return;
    const key = date.toLocaleString("en-US", { month: "short", year: "2-digit" });
    monthMap[key] = (monthMap[key] || 0) + 1;
  });
  return Object.entries(monthMap).map(([month, count]) => ({ month, count }));
}

export default function TagsView() {
  const router = useRouter();

  const [tags, setTags]             = useState([]);
  const [chartData, setChartData]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [isAdmin, setIsAdmin]       = useState(false);

  const [formOpen, setFormOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected]     = useState(null);
  const [saving, setSaving]         = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token      = localStorage.getItem("token");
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
        fetchTags(token);
      } catch {
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);

  // ── fetch ─────────────────────────────────────────────────────────────────
  const fetchTags = async (token) => {
    try {
      const res  = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      const list = json.data || [];
      setTags(list);
      setChartData(buildChartData(list));
    } catch (error) {
      console.error("Failed to fetch tags:", error);
    } finally {
      setLoading(false);
    }
  };

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const openAdd  = ()    => { setSelected(null); setFormOpen(true);   };
  const openEdit = (tag) => { setSelected(tag);  setFormOpen(true);   };
  const openDel  = (tag) => { setSelected(tag);  setDeleteOpen(true); };

  const handleSave = async (payload) => {
    const token = localStorage.getItem("token");
    setSaving(true);
    try {
      const isEdit = Boolean(payload.id);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tags${isEdit ? `/${payload.id}` : ""}`,
        {
          method:  isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:  `Bearer ${token}`,
          },
          body: JSON.stringify({ name: payload.name, slug: payload.slug }),
        }
      );
      const json = await res.json();
      const saved = json.data ?? json;

      setTags((prev) =>
        isEdit
          ? prev.map((t) => (t.id === saved.id ? saved : t))
          : [...prev, saved]
      );
    } catch (error) {
      console.error("Failed to save tag:", error);
    } finally {
      setSaving(false);
      setFormOpen(false);
    }
  };

  const handleDelete = async (tag) => {
    const token = localStorage.getItem("token");
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags/${tag.id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setTags((prev) => prev.filter((t) => t.id !== tag.id));
    } catch (error) {
      console.error("Failed to delete tag:", error);
    } finally {
      setDeleteOpen(false);
    }
  };

  // ── render guards ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-muted-foreground text-sm">Loading tags...</div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="space-y-6 p-6 max-w-5xl mx-auto">
      <TagsHeader onAdd={openAdd} />

      <TagsTable
        tags={tags}
        loading={loading}
        onEdit={openEdit}
        onDelete={openDel}
      />

      <TagsUsageChart data={chartData} />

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