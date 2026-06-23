// frontend/news-mugen/src/app/admin/layout.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/AppSidebar";


export default function AdminLayout({ children }) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const { logout, token } = useAuth();
  useEffect(() => {
    // Baca langsung dari localStorage (tidak melalui AuthContext)
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      console.log("Admin Layout - Direct check:", {
        hasToken: !!token,
        hasStoredUser: !!storedUser,
        storedUser: storedUser ? JSON.parse(storedUser) : null,
      });

      if (!token || !storedUser) {
        console.log("No auth data, redirecting to login");
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        console.log("User role:", parsedUser.role);

        if (parsedUser.role !== "ADMIN") {
          console.log("Not admin, redirecting to home");
          router.replace("/");
          setLoading(false);
          return;
        }

        // Admin authenticated
        setUser(parsedUser);
        setIsAdmin(true);
        setLoading(false);
      } catch (error) {
        console.error("Failed to parse user:", error);
        router.replace("/login");
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/online-status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isOnline: false,
          }),
        });
      }

      await logout();

      setUser(null);
      setIsAdmin(false);

      router.replace("/login");
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading admin panel...</div>
      </div>
    );
  }

  if (!isAdmin || !user) {
    return null;
  }

return (
  <SidebarProvider>
    <AppSidebar onLogout={handleLogout} />

    <main className="flex-1">
      <header className="border-b h-16 flex items-center px-4">
        <SidebarTrigger />

        <div className="ml-auto">
          <span className="text-sm">
            {user?.name || user?.username}
          </span>
        </div>
      </header>

      <div className="p-6">
        {children}
      </div>
    </main>
  </SidebarProvider>
);
}
