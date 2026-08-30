// frontend/news-mugen/src/app/public/article/page.js
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

export default function PublicArticlesPage() {
  const searchParams = useSearchParams();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const page = parseInt(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  useEffect(() => {
    fetchArticles();
  }, [page, search, category]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 10,
        status: "PUBLISHED",
        type: "ARTICLE", // ✅ Hanya ambil artikel, bukan berita
        ...(search && { search }),
        ...(category && { categoryId: category }),
      });

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles?${params}`,
      );
      const data = await res.json();

      setArticles(data.data || []);
      setMeta(data.meta || { page, limit: 10, total: 0, pages: 0 });
    } catch (error) {
      console.error("Failed to fetch articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const searchValue = formData.get("search");
    window.location.href = `/public/article?search=${searchValue}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="text-gray-500">Loading articles...</div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Artikel</h1>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Cari artikel..."
              className="flex-1 p-2 border rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Search
            </button>
          </form>
        </div>

        {/* Article List */}
        {articles.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            Tidak ada artikel ditemukan
          </div>
        ) : (
          <div className="grid gap-6">
            {articles.map((article) => (
              <article
                key={article.id}
                className="border-b pb-6 transition p-4 rounded"
              >
                <Link href={`/public/article/${article.slug}`}>
                  <h2 className="text-xl font-semibold text-blue-400 hover:underline mb-2">
                    {article.title}
                  </h2>
                </Link>
                <p className="mb-2">{article.excerpt}</p>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span>👤 {article.author?.name}</span>
                  <span>
                    📅 {new Date(article.createdAt).toLocaleDateString("id-ID")}
                  </span>
                  <span>👁️ {article.views} views</span>
                  <span>📁 {article.category?.name}</span>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from(
              { length: Math.min(meta.pages, 10) },
              (_, i) => i + 1,
            ).map((p) => (
              <Link
                key={p}
                href={`/public/article?page=${p}${search ? `&search=${search}` : ""}`}
                className={`px-3 py-1 rounded ${
                  page === p
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}