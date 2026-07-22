// frontend/news-mugen/src/components/admin/tags/TagsView.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import TagsHeader from "./TagsHeader";
import TagsTable from "./TagsTable";
import TagsUsageChart from "./TagsUsageChart";
import TagFormDialog from "./TagFormDialog";
import TagDeleteDialog from "./TagDeleteDialog";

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
  const { token } = useAuth();

  const [tags, setTags] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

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
        fetchTags();
      } catch {
        router.replace("/login");
      }
    };

    if (token) {
      checkAuth();
    }
  }, [token, router]);

  const fetchTags = async () => {
    if (!token) {
      console.error("No token available");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      if (!res.ok) {
        throw new Error(`Failed to fetch tags (status ${res.status})`);
      }

      const json = await res.json();
      console.log("Tags response:", json);

      // ✅ Sesuai dengan response backend: { success: true, data: [...], total: ... }
      let list = json.data || [];
      
      // ✅ Format data untuk frontend
      list = list.map(tag => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        createdAt: tag.createdAt || new Date().toISOString(),
        // ✅ Gunakan articleCount dari backend
        articles: [], // Untuk kompatibilitas
        articleCount: tag.articleCount || tag._count?.articles || 0,
        _count: tag._count || { articles: tag.articleCount || 0 }
      }));
      
      console.log("Processed tags:", list);
      
      setTags(list);
      setChartData(buildChartData(list));
    } catch (error) {
      console.error("Failed to fetch tags:", error);
      setError("Failed to load tags. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
      const url = `${process.env.NEXT_PUBLIC_API_URL}/tags${isEdit ? `/${payload.id}` : ""}`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          name: payload.name.trim(), 
        }),
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || `Failed to save tag (status ${res.status})`);
      }

      // ✅ Response: { success: true, message: "...", data: {...} }
      const saved = json.data;

      if (!saved?.id || !saved?.name) {
        throw new Error("Server returned an unexpected response.");
      }

      let updatedTags;
      if (isEdit) {
        updatedTags = tags.map((t) => 
          t.id === saved.id ? { 
            ...saved, 
            articles: [], 
            articleCount: 0,
            _count: { articles: 0 }
          } : t
        );
      } else {
        updatedTags = [{ 
          ...saved, 
          articles: [], 
          articleCount: 0,
          _count: { articles: 0 }
        }, ...tags];
      }
      
      setTags(updatedTags);
      setChartData(buildChartData(updatedTags));
      setFormOpen(false);
    } catch (error) {
      console.error("Failed to save tag:", error);
      setError(error.message || "Failed to save tag.");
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tags/${tag.id}`, {
        method: "DELETE",
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.message || `Failed to delete tag (status ${res.status})`);
      }

      const updatedTags = tags.filter((t) => t.id !== tag.id);
      setTags(updatedTags);
      setChartData(buildChartData(updatedTags));
      setDeleteOpen(false);
    } catch (error) {
      console.error("Failed to delete tag:", error);
      setError(error.message || "Failed to delete tag.");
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

  // ✅ Hitung stats dengan articleCount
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
          <p className="text-sm text-muted-foreground">With Articles</p>
          <p className="text-2xl font-bold mt-2">{tagsWithArticles}</p>
        </div>
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">Total Articles</p>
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

      {/* Chart */}
      {chartData.length > 0 ? (
        <div className="bg-background rounded-lg border p-4 md:p-6">
          <TagsUsageChart data={chartData} />
        </div>
      ) : (
        <div className="bg-background rounded-lg border p-8 text-center">
          <p className="text-muted-foreground">No chart data available yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create tags to see usage statistics
          </p>
        </div>
      )}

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