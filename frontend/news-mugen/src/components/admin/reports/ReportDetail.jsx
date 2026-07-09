// components/admin/reports/ReportDetail.jsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  ArrowLeft, User, FileText, MessageSquare,
  Calendar, Tag, AlertTriangle, ShieldAlert,
  CheckCheck, TriangleAlert, Ban, UserX, Trash2,
} from "lucide-react";

// ── Enums sesuai backend ──────────────────────────────────────────────────────
// Status yang valid untuk endpoint resolve: RESOLVED, REJECTED, ESCALATED
const  ALL_STATUS_OPTIONS = [
  { value: "RESOLVED", label: "Resolved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ESCALATED", label: "Escalated" },
];

// Status lengkap untuk ditampilkan di info (tapi tidak semua bisa di-resolve)
const RESOLVE_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ESCALATED", label: "Escalated" },
];

const ACTION_OPTIONS = [
  { value: "NO_ACTION", label: "Tidak ada tindakan", icon: null },
  { value: "WARNING", label: "Kirim peringatan ke user", icon: TriangleAlert },
  { value: "DELETE_CONTENT", label: "Hapus konten", icon: Trash2 },
  { value: "BAN_USER", label: "Ban user", icon: Ban },
];

// ── helpers ───────────────────────────────────────────────────────────────────
function formatDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function InfoRow({ icon: Icon, label, value, valueClass = "" }) {
  return (
    <div className="flex items-start justify-between py-2 border-b last:border-0 gap-4">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-shrink-0">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <div className={`text-xs font-medium text-right max-w-[55%] break-words ${valueClass}`}>
        {value ?? "—"}
      </div>
    </div>
  );
}

const PRIORITY_CLASS = {
  LOW: "bg-gray-100 text-gray-600",
  MEDIUM: "bg-sky-100 text-sky-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700 font-semibold",
};

// ── main ──────────────────────────────────────────────────────────────────────
export function ReportDetail({ report, onBack, onResolve }) {
  // ✅ Default status ke RESOLVED jika status saat ini tidak valid untuk resolve
  const defaultResolveStatus = ["RESOLVED", "REJECTED", "ESCALATED"].includes(report.status)
    ? report.status
    : "RESOLVED";

  const [status, setStatus] = useState(defaultResolveStatus);
  const [action, setAction] = useState("NO_ACTION");
  const [adminNote, setAdminNote] = useState(report.adminNotes ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [noteError, setNoteError] = useState(false);

  const reporter = report.reporter;
  const reportedUser = report.reportedUser;

  const handleSubmit = async () => {
    // ✅ Validasi adminNote
    const trimmedNote = adminNote.trim();
    if (!trimmedNote) {
      setNoteError(true);
      toast.error("Catatan admin wajib diisi");
      return;
    }
    setNoteError(false);

    // ✅ Validasi status
    const validStatuses = ["RESOLVED", "REJECTED", "ESCALATED"];
    if (!validStatuses.includes(status)) {
      toast.error(`Status harus salah satu: ${validStatuses.join(", ")}`);
      return;
    }

    setSubmitting(true);
    try {
      await onResolve(report.id, { 
        status, 
        adminNote: trimmedNote, 
        action 
      });
      toast.success("Laporan berhasil diproses");
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.message || "Gagal memproses laporan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </Button>
        <Separator orientation="vertical" className="h-5" />
        <div>
          <h1 className="text-base font-semibold leading-none">Detail laporan</h1>
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            Ref: {report.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        {report.priority && (
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${PRIORITY_CLASS[report.priority] ?? ""}`}>
            {report.priority}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Kiri: info lengkap ─────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Info laporan */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Informasi laporan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow icon={Tag} label="Kategori" value={report.category?.name} />
              <InfoRow icon={User} label="Pelapor" value={`${reporter?.name ?? "—"} (${reporter?.email ?? ""})`} />
              <InfoRow icon={Calendar} label="Dilaporkan" value={formatDate(report.createdAt)} />
              <InfoRow
                icon={AlertTriangle}
                label="Status"
                value={report.status}
                valueClass={
                  report.status === "PENDING" ? "text-amber-600" :
                  report.status === "REVIEWING" ? "text-blue-600" :
                  "text-emerald-600"
                }
              />
              {report.resolvedAt && (
                <InfoRow icon={CheckCheck} label="Diselesaikan" value={formatDate(report.resolvedAt)} />
              )}
            </CardContent>
          </Card>

          {/* Judul & deskripsi laporan */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Isi laporan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.title && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Judul</p>
                  <p className="text-sm font-medium">{report.title}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground mb-1">Deskripsi</p>
                <div className="bg-muted/50 rounded-md p-3 text-sm leading-relaxed border">
                  {report.description ?? (
                    <span className="italic text-muted-foreground">Tidak ada deskripsi.</span>
                  )}
                </div>
              </div>
              {report.evidence && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Bukti</p>
                  <div className="bg-muted/50 rounded-md p-3 text-xs font-mono border break-all">
                    {report.evidence}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Konten yang dilaporkan */}
          {(report.article || report.comment) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                  {report.article
                    ? <FileText className="w-4 h-4 text-muted-foreground" />
                    : <MessageSquare className="w-4 h-4 text-muted-foreground" />
                  }
                  Konten yang dilaporkan
                </CardTitle>
              </CardHeader>
              <CardContent>
                {report.article && (
                  <>
                    <p className="text-sm font-medium">{report.article.title}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">
                      /article/{report.article.slug}
                    </p>
                  </>
                )}
                {report.comment && (
                  <p className="text-sm text-muted-foreground line-clamp-4">
                    {report.comment.content}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* User yang dilaporkan */}
          {reportedUser && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                  <UserX className="w-4 h-4 text-rose-500" />
                  User yang dilaporkan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <InfoRow icon={User} label="Nama" value={reportedUser.name} />
                <InfoRow icon={Tag} label="Email" value={reportedUser.email} />
                <InfoRow icon={ShieldAlert} label="Role" value={reportedUser.role} />
                <InfoRow
                  icon={CheckCheck}
                  label="Status akun"
                  value={reportedUser.isActive ? "Aktif" : "Nonaktif"}
                  valueClass={reportedUser.isActive ? "text-emerald-600" : "text-rose-600"}
                />
              </CardContent>
            </Card>
          )}

          {/* Catatan admin sebelumnya */}
          {report.adminNotes && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Catatan admin sebelumnya</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs whitespace-pre-wrap font-mono bg-muted/50 rounded-md p-3 border text-muted-foreground">
                  {report.adminNotes}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Kanan: tindakan ────────────────────────────────────────────── */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                <CheckCheck className="w-4 h-4 text-muted-foreground" />
                Tindakan admin
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status - HANYA yang valid untuk resolve */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Status <span className="text-red-500">*</span>
                </Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RESOLVE_STATUS_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">
                  Hanya status yang valid untuk resolve: RESOLVED, REJECTED, ESCALATED
                </p>
              </div>

              {/* Action */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Tindakan
                </Label>
                <Select value={action} onValueChange={setAction}>
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTION_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">
                  Hanya berlaku saat status RESOLVED
                </p>
              </div>

              {/* Warning saat action berbahaya */}
              {(action === "BAN_USER" || action === "DELETE_CONTENT") && (
                <div className="rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3 text-xs text-amber-800 dark:text-amber-300 flex gap-1.5">
                  <TriangleAlert className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  {action === "BAN_USER"
                    ? "User akan langsung di-ban saat kamu klik Simpan."
                    : "Konten akan dihapus/diarsipkan permanen."}
                </div>
              )}

              {/* Catatan admin - WAJIB */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Catatan admin <span className="text-red-500">*</span>
                  <span className="text-[10px] text-muted-foreground ml-1">(wajib diisi)</span>
                </Label>
                <Textarea
                  placeholder="Tulis catatan tindakan..."
                  value={adminNote}
                  onChange={(e) => {
                    setAdminNote(e.target.value);
                    if (e.target.value.trim()) setNoteError(false);
                  }}
                  className={`text-sm min-h-[100px] resize-none ${noteError ? "border-red-500 focus:ring-red-500" : ""}`}
                />
                {noteError && (
                  <p className="text-xs text-red-500">Catatan admin harus diisi</p>
                )}
              </div>

              <Button
                className="w-full"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Menyimpan..." : "Simpan tindakan"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}