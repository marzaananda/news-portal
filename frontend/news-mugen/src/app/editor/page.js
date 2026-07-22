// frontend/news-mugen/src/app/editor/page.js
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";

export default function EditorRootPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
        return;
      }

      if (user.role === "EDITOR" || user.role === "ADMIN") {
        router.replace("/editor/dashboard");
      } else {
        router.replace("/");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-background text-foreground">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Memuat dashboard editor...
      </p>
    </div>
  );
}
