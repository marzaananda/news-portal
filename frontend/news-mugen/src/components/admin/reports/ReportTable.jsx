// components/admin/reports/reportTable.js
"use client";

import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Eye, MoreHorizontal, CheckCheck, Loader2,
  Trash2, ChevronLeft, ChevronRight,
  FileText, MessageSquare, Flag, XCircle, AlertCircle,
} from "lucide-react";

// ✅ Tambahkan REJECTED dan ESCALATED
const STATUS_STYLE = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
  REVIEWING: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  RESOLVED: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300",
  REJECTED: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300",
  ESCALATED: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300",
};

const STATUS_LABEL = {
  PENDING: "Pending",
  REVIEWING: "Reviewing",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
  ESCALATED: "Escalated",
};

const PRIORITY_STYLE = {
  LOW: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  MEDIUM: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
  HIGH: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  URGENT: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

function StatusBadge({ status }) {
  return (
    <Badge variant="outline" className={`text-xs px-2 py-0.5 ${STATUS_STYLE[status] ?? "bg-muted text-muted-foreground"}`}>
      {STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

function PriorityBadge({ priority }) {
  if (!priority) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${PRIORITY_STYLE[priority] ?? ""}`}>
      {priority}
    </span>
  );
}

function ReporterCell({ reporter }) {
  const name = reporter?.name ?? reporter?.email ?? "Pengguna";
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium flex-shrink-0">
        {initials}
      </div>
      <div className="min-w-0">
        <p className="text-sm leading-none truncate max-w-[120px]">{name}</p>
        {reporter?.email && (
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate max-w-[120px]">{reporter.email}</p>
        )}
      </div>
    </div>
  );
}

function TargetCell({ report }) {
  if (report.article) {
    return (
      <div className="flex items-start gap-1.5 max-w-[150px]">
        <FileText className="w-3 h-3 mt-0.5 flex-shrink-0 text-muted-foreground" />
        <span className="text-xs line-clamp-2 text-muted-foreground">
          {report.article.title}
        </span>
      </div>
    );
  }
  if (report.comment) {
    return (
      <div className="flex items-start gap-1.5 max-w-[150px]">
        <MessageSquare className="w-3 h-3 mt-0.5 flex-shrink-0 text-muted-foreground" />
        <span className="text-xs line-clamp-2 text-muted-foreground">
          {report.comment.content}
        </span>
      </div>
    );
  }
  if (report.reportedUser) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground truncate max-w-[120px]">
          {report.reportedUser.name ?? report.reportedUser.email}
        </span>
      </div>
    );
  }
  return <span className="text-xs text-muted-foreground">—</span>;
}

function TableSkeleton() {
  return Array.from({ length: 6 }).map((_, i) => (
    <TableRow key={i}>
      {Array.from({ length: 8 }).map((_, j) => (
        <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
      ))}
    </TableRow>
  ));
}

function EmptyState() {
  return (
    <TableRow>
      <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
        <Flag className="w-8 h-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">Tidak ada laporan ditemukan</p>
      </TableCell>
    </TableRow>
  );
}

function formatDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export function ReportTable({
  reports, loading, pagination, currentPage,
  onPageChange, onView, onStatusChange, onDelete,
}) {
  // ✅ Helper untuk mengecek apakah status valid untuk resolve
  const canResolve = (status) => {
    return ["RESOLVED", "REJECTED", "ESCALATED"].includes(status);
  };

  return (
    <div className="rounded-md border overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[70px] text-xs">Ref</TableHead>
              <TableHead className="min-w-[120px] text-xs">Pelapor</TableHead>
              <TableHead className="w-[100px] text-xs">Kategori</TableHead>
              <TableHead className="min-w-[130px] text-xs">Target</TableHead>
              <TableHead className="min-w-[120px] text-xs">Judul</TableHead>
              <TableHead className="w-[80px] text-xs">Prioritas</TableHead>
              <TableHead className="w-[90px] text-xs">Tanggal</TableHead>
              <TableHead className="w-[90px] text-xs">Status</TableHead>
              <TableHead className="w-[40px]"></TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableSkeleton />
            ) : reports.length === 0 ? (
              <EmptyState />
            ) : (
              reports.map((report) => (
                <TableRow
                  key={report.id}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() => onView(report)}
                >
                  <TableCell className="font-mono text-[10px] text-muted-foreground whitespace-nowrap">
                    {report.id.slice(0, 8).toUpperCase()}
                  </TableCell>

                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <ReporterCell reporter={report.reporter} />
                  </TableCell>

                  <TableCell>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {report.category?.name ?? "—"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <TargetCell report={report} />
                  </TableCell>

                  <TableCell>
                    <span className="text-sm line-clamp-1">
                      {report.title ?? "—"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <PriorityBadge priority={report.priority} />
                  </TableCell>

                  <TableCell className="text-[10px] text-muted-foreground whitespace-nowrap">
                    {formatDate(report.createdAt)}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={report.status} />
                  </TableCell>

                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="w-3.5 h-3.5" />
                          <span className="sr-only">Menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem onClick={() => onView(report)}>
                          <Eye className="w-3.5 h-3.5 mr-2" />
                          Lihat detail
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onStatusChange(report.id, "REVIEWING")}
                          disabled={report.status === "REVIEWING" || report.status === "RESOLVED" || report.status === "REJECTED" || report.status === "ESCALATED"}
                        >
                          <Loader2 className="w-3.5 h-3.5 mr-2" />
                          Tandai reviewing
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onStatusChange(report.id, "RESOLVED")}
                          disabled={report.status === "RESOLVED" || report.status === "REJECTED" || report.status === "ESCALATED"}
                        >
                          <CheckCheck className="w-3.5 h-3.5 mr-2" />
                          Tandai resolved
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onStatusChange(report.id, "REJECTED")}
                          disabled={report.status === "REJECTED" || report.status === "RESOLVED" || report.status === "ESCALATED"}
                        >
                          <XCircle className="w-3.5 h-3.5 mr-2" />
                          Tandai rejected
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onStatusChange(report.id, "ESCALATED")}
                          disabled={report.status === "ESCALATED" || report.status === "RESOLVED" || report.status === "REJECTED"}
                        >
                          <AlertCircle className="w-3.5 h-3.5 mr-2" />
                          Tandai escalated
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onDelete(report.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-2" />
                          Hapus laporan
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t text-xs text-muted-foreground">
          <span>
            Halaman {currentPage} dari {pagination.totalPages} ({pagination.total} laporan)
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline" size="icon" className="h-7 w-7"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline" size="icon" className="h-7 w-7"
              disabled={currentPage >= pagination.totalPages}
              onClick={() => onPageChange(currentPage + 1)}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}