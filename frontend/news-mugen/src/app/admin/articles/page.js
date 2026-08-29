// frontend/news-mugen/src/app/admin/articles/page.js
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminArticlesRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace("/admin/content?type=ARTICLE");
  }, [router]);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      <p className="text-sm text-muted-foreground">Mengalihkan ke halaman konten...</p>
    </div>
  );
}