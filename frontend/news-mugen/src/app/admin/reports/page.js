// app/admin/reports/page.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { ReportTable } from "@/components/admin/reports/ReportTable";
import { ReportDetail } from "@/components/admin/reports/ReportDetail";
import { ReportStats } from "@/components/admin/reports/ReportStats";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Download, RefreshCw } from "lucide-react";
import { reportService } from "@/service/report.service";
import { toast } from "sonner";

const STATUS_TABS = [
  { value: "all", label: "Semua" },
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ESCALATED", label: "Escalated" },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "Semua prioritas" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    categoryId: "all",
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [pendingCount, setPendingCount] = useState(0);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.priority !== "all" && { priority: filters.priority }),
        ...(filters.categoryId !== "all" && { categoryId: filters.categoryId }),
      };
      const res = await reportService.getAllReports(params);
      setReports(res.data ?? []);
      setPagination({
        total: res.meta?.total ?? 0,
        totalPages: res.meta?.pages ?? 1,
      });
    } catch {
      toast.error("Gagal memuat laporan.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await reportService.getReportStats();
      const d = res.data ?? res;
      setStats(d);
      setPendingCount(d.pending ?? 0);
      if (d.byCategory?.length) {
        setCategories([
          { value: "all", label: "Semua kategori" },
          ...d.byCategory.map((c) => ({
            value: c.categoryId ?? c.category,
            label: `${c.category} (${c.count})`,
          })),
        ]);
      }
    } catch {
      // stats opsional
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleTabChange = (v) =>
    setFilters((p) => ({ ...p, status: v, page: 1 }));
  const handlePriorityChange = (v) =>
    setFilters((p) => ({ ...p, priority: v, page: 1 }));
  const handleCategoryChange = (v) =>
    setFilters((p) => ({ ...p, categoryId: v, page: 1 }));
  const handlePageChange = (v) => setFilters((p) => ({ ...p, page: v }));

  // ✅ Validasi status sebelum resolve
  const handleResolve = async (id, payload) => {
    console.log("=== RESOLVE REPORT ===");
    console.log("ID:", id);
    console.log("Payload:", payload);

    // ✅ Validasi status
    const validStatuses = ["RESOLVED", "REJECTED", "ESCALATED"];
    if (!validStatuses.includes(payload.status)) {
      toast.error(`Status harus: ${validStatuses.join(", ")}`);
      return;
    }

    // ✅ Validasi adminNote
    if (!payload.adminNote?.trim()) {
      toast.error("Catatan admin wajib diisi");
      return;
    }

    try {
      const result = await reportService.resolveReport(id, payload);
      console.log("Resolve result:", result);

      toast.success("Laporan berhasil ditangani.");
      setSelectedReport(null);
      fetchReports();
      fetchStats();
    } catch (error) {
      console.error("Resolve error:", error);
      toast.error(error.message || "Gagal memproses laporan.");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      // ✅ Status perubahan untuk PENDING/REVIEWING/RESOLVED saja
      const validStatuses = ["PENDING", "REVIEWING", "RESOLVED", "REJECTED", "ESCALATED"];
      if (!validStatuses.includes(status)) {
        toast.error(`Status tidak valid`);
        return;
      }

      // ✅ Jika status RESOLVED/REJECTED/ESCALATED, butuh adminNote
      const resolveStatuses = ["RESOLVED", "REJECTED", "ESCALATED"];
      if (resolveStatuses.includes(status)) {
        toast.warning("Gunakan tombol 'Lihat detail' untuk resolve dengan catatan");
        return;
      }

      await reportService.resolveReport(id, { 
        status, 
        adminNote: `Status diubah ke ${status} dari dashboard` 
      });
      toast.success("Status laporan diperbarui.");
      fetchReports();
      fetchStats();
    } catch (error) {
      console.error("Status change error:", error);
      toast.error(error.message || "Gagal mengubah status.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await reportService.deleteReport(deleteTarget);
      toast.success("Laporan dihapus.");
      setDeleteTarget(null);
      fetchReports();
      fetchStats();
    } catch {
      toast.error("Gagal menghapus laporan.");
    }
  };

  const handleExport = async () => {
    try {
      const blob = await reportService.exportReports({
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.priority !== "all" && { priority: filters.priority }),
        ...(filters.categoryId !== "all" && { categoryId: filters.categoryId }),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reports-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Export berhasil diunduh.");
    } catch {
      toast.error("Gagal mengexport data.");
    }
  };

  if (selectedReport) {
    return (
      <ReportDetail
        report={selectedReport}
        onBack={() => setSelectedReport(null)}
        onResolve={handleResolve}
      />
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header with title and actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Laporan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola laporan konten dari pengguna
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              fetchReports();
              fetchStats();
            }}
            className="h-8"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="h-8"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <ReportStats stats={stats} loading={loading} />

      {/* Tabs + Filters - All in one row */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Tab buttons */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => handleTabChange(tab.value)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                  filters.status === tab.value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                }`}
              >
                {tab.label}
                {tab.value === "PENDING" && pendingCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-1.5 h-4 min-w-4 px-1 text-[9px] leading-none"
                  >
                    {pendingCount}
                  </Badge>
                )}
              </button>
            ))}
          </div>

          {/* Separator */}
          <div className="hidden sm:block h-6 w-px bg-border" />

          {/* Filter dropdowns */}
          <div className="flex items-center gap-2 flex-wrap">
            <Select
              value={filters.priority}
              onValueChange={handlePriorityChange}
            >
              <SelectTrigger className="w-[140px] h-8 text-xs">
                <SelectValue placeholder="Prioritas" />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.categoryId}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="w-[160px] h-8 text-xs">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                {(categories.length
                  ? categories
                  : [{ value: "all", label: "Semua kategori" }]
                ).map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4">
        <ReportTable
          reports={reports}
          loading={loading}
          pagination={pagination}
          currentPage={filters.page}
          onPageChange={handlePageChange}
          onView={setSelectedReport}
          onStatusChange={handleStatusChange}
          onDelete={(id) => setDeleteTarget(id)}
        />
      </div>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus laporan?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak bisa dibatalkan. Laporan akan dihapus permanen
              dari sistem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
