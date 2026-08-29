// frontend/news-mugen/src/app/admin/content/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Newspaper, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ContentTable } from "@/components/content/ContentTable";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminContentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState(searchParams.get("type") || "all");
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });

  const fetchContents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(type !== "all" && { type }),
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
  }, [pagination.page, type]);

  const handleTypeChange = (value) => {
    setType(value);
    router.push(`/admin/content?type=${value}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Konten</h1>
          <p className="text-sm text-muted-foreground">Kelola semua konten (Artikel & Berita)</p>
        </div>
        <Link href="/admin/content/create">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Buat Konten
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <Tabs value={type} onValueChange={handleTypeChange}>
        <TabsList>
          <TabsTrigger value="all">Semua</TabsTrigger>
          <TabsTrigger value="ARTICLE">
            <FileText className="h-4 w-4 mr-1" />
            Artikel
          </TabsTrigger>
          <TabsTrigger value="NEWS">
            <Newspaper className="h-4 w-4 mr-1" />
            Berita
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Table */}
      <ContentTable
        contents={contents}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination({ ...pagination, page })}
        onRefresh={fetchContents}
      />
    </div>
  );
}