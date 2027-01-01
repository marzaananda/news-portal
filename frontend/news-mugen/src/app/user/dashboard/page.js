// frontend/news-mugen/src/app/user/dashboard/page.js
"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, UserCheck, Settings } from "lucide-react";

export default function UserDashboardPage() {
  const { user } = useAuth();
  const isEditorOrAdmin = user?.role === "EDITOR" || user?.role === "ADMIN";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Halo, {user?.name || "Pembaca"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kelola akun dan pantau status akses penulis Anda di sini.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Role Saat Ini</CardDescription>
            <CardTitle className="text-xl flex items-center gap-2">
              <Badge variant="secondary">{user?.role || "USER"}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {isEditorOrAdmin
              ? "Akun Anda sudah memiliki akses pengelolaan konten."
              : "Akses saat ini: membaca, menyukai, dan berkomentar pada artikel."}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Aktivitas</CardDescription>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Portal Artikel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href="/article">Jelajahi Artikel</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pengaturan</CardDescription>
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="h-4 w-4" /> Profil Akun
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href="/user/profile">Edit Profil</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Slot pengajuan upgrade ke EDITOR */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Upgrade ke Editor
          </CardTitle>
          <CardDescription>
            Ajukan permohonan agar Admin dapat meninjau akun Anda untuk akses
            menulis artikel.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isEditorOrAdmin ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Akun Anda sudah aktif sebagai <strong>{user.role}</strong>.
              </p>
              <Button asChild size="sm">
                <Link
                  href={
                    user.role === "ADMIN"
                      ? "/admin/dashboard"
                      : "/editor/dashboard"
                  }
                >
                  Buka Dashboard {user.role === "ADMIN" ? "Admin" : "Editor"}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Status pengajuan:{" "}
                <Badge variant="outline">Belum Mengajukan</Badge>
              </p>
              <Button size="sm" disabled>
                Ajukan Upgrade (Segera Aktif)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}