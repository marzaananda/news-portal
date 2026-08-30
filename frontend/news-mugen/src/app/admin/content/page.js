// frontend/news-mugen/src/app/admin/content/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Newspaper } from "lucide-react";
import { ContentTable } from "@/components/admin/content/ContentTable";

export default function AdminContentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState(searchParams.get("type") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({ 
    page: 1, 
    limit: 10, 
    total: 0, 
    pages: 0 
  });

  const fetchContents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(search && { search }),
        ...(typeFilter && { type: typeFilter }),
        ...(statusFilter && { status: statusFilter }),
      });

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/admin/all?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.ok) {
        const data = await res.json();
        setContents(data.data || []);
        setPagination(data.meta || { page: 1, limit: 10, total: 0, pages: 0 });
      }
    } catch (error) {
      console.error("Failed to fetch contents:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContents();
  }, [pagination.page, typeFilter, statusFilter, search]);

  // Update URL ketika filter berubah
  useEffect(() => {
    const params = new URLSearchParams();
    if (typeFilter) params.set("type", typeFilter);
    if (search) params.set("search", search);
    const queryString = params.toString();
    router.push(`/admin/content${queryString ? `?${queryString}` : ""}`);
  }, [typeFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Konten</h1>
          <p className="text-sm text-muted-foreground">
            Kelola semua konten (Artikel & Berita)
          </p>
        </div>
        <Link href="/admin/content/create">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Buat Konten
          </Button>
        </Link>
      </div>

      {/* Stats Info */}
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span>Total: {pagination.total || 0}</span>
        <span>•</span>
        <span className="flex items-center gap-1">
          <FileText className="h-4 w-4" />
          Artikel: {contents.filter(c => c.type === "ARTICLE").length}
        </span>
        <span className="flex items-center gap-1">
          <Newspaper className="h-4 w-4" />
          Berita: {contents.filter(c => c.type === "NEWS").length}
        </span>
      </div>

      {/* Table with Filters */}
      <ContentTable
        contents={contents}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination({ ...pagination, page })}
        onRefresh={fetchContents}
        search={search}
        onSearchChange={setSearch}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />
    </div>
  );
}