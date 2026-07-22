// frontend/news-mugen/src/app/editor/layout.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EditorLayout({ children }) {
  const router = useRouter();
  const { user, token, loading } = useAuth();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!token || !user) {
        router.replace("/login");
        return;
      }

      if (user.role !== "EDITOR" && user.role !== "ADMIN") {
        router.replace("/");
        return;
      }

      setIsAuthorized(true);
    }
  }, [user, token, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center px-4">
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[280px]">
              <EditorSidebar onClose={() => setIsMobileOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex-1 text-center font-semibold text-sm">
            Editor Panel
          </div>
          <div className="w-9" /> {/* Spacer for centering */}
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex">
        <div className="w-64 flex-shrink-0 border-r bg-background min-h-screen">
          <EditorSidebar />
        </div>
        <main className="flex-1 min-h-screen">
          <div className="p-4 md:p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Content */}
      <div className="lg:hidden">
        <main className="p-4">
          {children}
        </main>
      </div>
    </div>
  );
}