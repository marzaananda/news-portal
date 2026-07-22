// frontend/news-mugen/src/components/settings/SettingsHeader.jsx
"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/ui/UserAvatar"; // ← default import
import { ArrowLeft, Settings } from "lucide-react";

export function SettingsHeader() {
  const { user } = useAuth();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between mx-auto px-4">
        <div className="flex items-center gap-4">
          <Link href="/editor/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm">Kembali</span>
          </Link>
          <div className="h-6 w-px bg-border" />
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-muted-foreground" />
            <h1 className="font-semibold">Pengaturan</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {user.name || user.username}
              </span>
              <UserAvatar user={user} className="h-8 w-8" />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}