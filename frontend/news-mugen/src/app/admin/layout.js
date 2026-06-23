// frontend/news-mugen/src/app/admin/layout.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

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
    <div className="min-h-screen bg-gray-100">
      {/* Admin Navbar */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link
                href="/admin/dashboard"
                className="text-xl font-bold text-blue-600"
              >
                Admin Panel
              </Link>
            </div>

            <div className="hidden md:flex space-x-8">
              <Link
                href="/admin/dashboard"
                className="text-gray-700 hover:text-blue-600"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/articles"
                className="text-gray-700 hover:text-blue-600"
              >
                Articles
              </Link>
              <Link
                href="/admin/category"
                className="text-gray-700 hover:text-blue-600"
              >
                Categories
              </Link>
              <Link
                href="/admin/users"
                className="text-gray-700 hover:text-blue-600"
              >
                Users
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user?.name || user?.username}
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 bg-red-500 text-white text-sm rounded-md hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
