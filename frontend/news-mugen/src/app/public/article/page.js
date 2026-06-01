// frontend/news-mugen/src/app/public/article/page.js
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const allArticles = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: `Artikel ${i + 1}`,
  slug: `artikel-${i + 1}`,
}));

const ITEMS_PER_PAGE = 5;

export default function ArticlePage({ searchParams }) {
  const router = useRouter();
  const { user, logout } = useAuth(); // ← gunakan useAuth
  const page = parseInt(searchParams.page) || 1;

  const start = (page - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const currentArticles = allArticles.slice(start, end);
  const totalPages = Math.ceil(allArticles.length / ITEMS_PER_PAGE);

  const handleLogout = async () => {
    await logout(); // ← panggil logout dari context
    router.push("/login");
  };

  return (
    <div style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          borderBottom: "1px solid #ddd",
          paddingBottom: "10px",
        }}
      >
        <h1>Daftar Artikel</h1>
        <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
          {user && (
            <span>
              👋 {user.name} {user.isOnline && "(Online)"}
            </span>
          )}
          <button
            onClick={handleLogout}
            style={{
              padding: "8px 16px",
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Article list */}
      {currentArticles.map((article) => (
        <div key={article.id} style={{ marginBottom: "10px" }}>
          <Link href={`/public/article/${article.slug}`}>
            {article.title}
          </Link>
        </div>
      ))}

      {/* Pagination */}
      <div style={{ marginTop: "20px" }}>
        {Array.from({ length: totalPages }, (_, i) => (
          <Link
            key={i}
            href={`/public/article?page=${i + 1}`}
            style={{
              marginRight: "10px",
              fontWeight: page === i + 1 ? "bold" : "normal",
            }}
          >
            {i + 1}
          </Link>
        ))}
      </div>
    </div>
  );
}