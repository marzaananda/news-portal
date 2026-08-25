// frontend/news-mugen/src/app/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cek user dari localStorage
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Failed to parse user:", e);
      }
    }
    setLoading(false);
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem("token");

    // Update status online ke false di backend
    if (token) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/online-status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ isOnline: false }),
          },
        );

        if (!response.ok) {
          console.error("Failed to update online status");
        }
      } catch (error) {
        console.error("Logout API error:", error);
      }
    }

    // Hapus localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Redirect ke login
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-foreground-500">Loading...</div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Selamat Datang di News Portal
            </h2>
            <p className="text-xl text-foreground-600 mb-8">
              Portal berita terpercaya dengan informasi terkini dan terakurat
            </p>

            {user ? (
              <div className="space-y-4">
                <p className="text-foreground-600">
                  Halo,{" "}
                  <span className="font-semibold">
                    {user.name || user.username}
                  </span>
                  ! Selamat membaca artikel-artikel terbaru kami.
                </p>
                <Link
                  href="/public/article"
                  className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Lihat Semua Artikel
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-foreground-600">
                  Bergabunglah dengan ribuan pembaca lainnya
                </p>
                <div className="flex gap-4 justify-center">
                  <Link
                    href="/public/article"
                    className="px-6 py-3 bg-background text-foreground rounded-lg hover:bg-background transition"
                  >
                    Baca Artikel
                  </Link>
                  <Link
                    href="/register"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Daftar Sekarang
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Featured Section (Opsional) */}
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            <div className="bg-background-900 p-6 rounded-lg shadow">
              <div className="text-3xl mb-3">📰</div>
              <h3 className="font-semibold text-lg mb-2">Berita Terkini</h3>
              <p className="text-foreground-600 text-sm">
                Dapatkan informasi terbaru dari berbagai kategori
              </p>
            </div>
            <div className="bg-background-900 p-6 rounded-lg shadow">
              <div className="text-3xl mb-3">💬</div>
              <h3 className="font-semibold text-lg mb-2">Diskusi Aktif</h3>
              <p className="text-foreground-600 text-sm">
                Berkomentar dan berdiskusi dengan pembaca lain
              </p>
            </div>
            <div className="bg-background-900 p-6 rounded-lg shadow">
              <div className="text-3xl mb-3">🔔</div>
              <h3 className="font-semibold text-lg mb-2">Notifikasi</h3>
              <p className="text-foreground-600 text-sm">
                Dapatkan notifikasi untuk artikel favoritmu
              </p>
            </div>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}
