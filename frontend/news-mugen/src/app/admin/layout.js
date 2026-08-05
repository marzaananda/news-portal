// frontend/news-mugen/src/app/admin/layout.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  SidebarProvider, 
  SidebarTrigger,
  SidebarInset 
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/AppSidebar";
import { Button } from "@/components/ui/button";
import { NotificationModal } from "@/components/notifications/NotificationModal"; // ✅ Import

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { token, user: authUser, logout } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        if (user.role !== "ADMIN") {
          router.replace("/");
          setLoading(false);
          return;
        }

        setIsAdmin(true);
        setLoading(false);
      } catch (error) {
        console.error("Failed to parse user:", error);
        router.replace("/login");
        setLoading(false);
      }
    };

    checkAuth();
  }, [token, router]);

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/online-status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isOnline: false }),
        });
      }

      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading admin panel...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar onLogout={handleLogout} />
        
        <SidebarInset className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center gap-2 px-3 sm:px-4 md:px-6">
              {/* SidebarTrigger */}
              <SidebarTrigger className="-ml-2" />
              
              <div className="flex-1 min-w-0">
                <h1 className="text-sm sm:text-base md:text-lg font-semibold truncate">
                  Admin Panel
                </h1>
              </div>

              {/* ✅ Notification Bell - Admin */}
              <NotificationModal role="admin" />

              {/* User Info */}
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="text-xs sm:text-sm text-muted-foreground hidden sm:inline truncate max-w-[100px] md:max-w-[150px]">
                  {authUser?.name || authUser?.username}
                </span>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-medium">
                    {authUser?.name?.charAt(0) || authUser?.username?.charAt(0) || "A"}
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-3 sm:p-4 md:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}