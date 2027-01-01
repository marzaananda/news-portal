// frontend/news-mugen/src/app/(public)/article/page.js
"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getArticles } from "@/service/article.service";

function ArticlesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    let ignore = false;

    const fetchArticles = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getArticles({
          page,
          limit: 10,
          status: "PUBLISHED",
          type: "ARTICLE", // Hanya ambil artikel, bukan berita
          search,
          categoryId: category,
        });

        if (!ignore) {
          setArticles(res?.data || []);
          setMeta(res?.meta || { page, limit: 10, total: 0, pages: 0 });
        }
      } catch (err) {
        console.error("Failed to fetch articles:", err);
        if (!ignore) {
          setError(err.message || "Gagal memuat artikel.");
          setArticles([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchArticles();
    return () => {
      ignore = true;
    };
  }, [page, search, category]);

  const buildHref = (targetPage, targetSearch = search) => {
    const params = new URLSearchParams();
    if (targetPage > 1) params.set("page", String(targetPage));
    if (targetSearch.trim()) params.set("search", targetSearch.trim());
    if (category) params.set("category", category);
    const qs = params.toString();
    return `/article${qs ? `?${qs}` : ""}`;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const searchValue = String(formData.get("search") || "");
    router.push(buildHref(1, searchValue));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Artikel</h1>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            key={search}
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Cari artikel..."
            className="flex-1 p-2 border rounded-lg bg-background"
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
      {loading ? (
        <div className="py-12 text-center text-muted-foreground">
          Loading articles...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      ) : articles.length === 0 ? (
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
              <Link href={`/article/${article.slug}`}>
                <h2 className="text-xl font-semibold text-blue-500 hover:underline mb-2">
                  {article.title}
                </h2>
              </Link>
              <p className="mb-2">{article.excerpt}</p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span>👤 {article.author?.name}</span>
                <span>
                  📅 {new Date(article.createdAt).toLocaleDateString("id-ID")}
                </span>
                <span>👁️ {article.views ?? 0} views</span>
                <span>📁 {article.category?.name}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && meta.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from(
            { length: Math.min(meta.pages, 10) },
            (_, i) => i + 1,
          ).map((p) => (
            <Link
              key={p}
              href={buildHref(p)}
              className={`px-3 py-1 rounded ${
                page === p
                  ? "bg-blue-600 text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PublicArticlesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-muted-foreground">
          Loading articles...
        </div>
      }
    >
      <ArticlesContent />
    </Suspense>
  );
}