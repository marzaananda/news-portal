// frontend/news-mugen/src/app/(public)/article/[slug]/page.js
"use client";

import { useState, useEffect, use } from "react";
import { notFound, useRouter } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { ArticleContent } from "@/components/admin/article/ArticleContent";
import { Badge } from "@/components/ui/badge";

export default function PublicArticleDetail({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { slug } = resolvedParams;

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchContent = async () => {
      setLoading(true);
      setError("");
      setIsNotFound(false);

      try {
        const res = await apiClient.get(
          `/articles/slug/${encodeURIComponent(slug)}`
        );
        const article = res?.data;

        if (!article) {
          if (!ignore) setIsNotFound(true);
          return;
        }

        if (article.type === "NEWS") {
          router.replace(`/news/${slug}`);
          return;
        }

        if (!ignore) {
          setContent(article);
        }
      } catch (err) {
        if (!ignore) {
          if (err?.status === 404) {
            setIsNotFound(true);
          } else {
            setError(err?.message || "Gagal memuat artikel.");
          }
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchContent();
    return () => {
      ignore = true;
    };
  }, [slug, router]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (isNotFound) return notFound();

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!content) return notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        href="/article"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-6"
      >
        ← Kembali ke Artikel
      </Link>

      <Badge className="mb-4 bg-blue-100 text-blue-700">📄 Artikel</Badge>

      <h1 className="text-3xl md:text-4xl font-bold mb-4">{content.title}</h1>

      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6 pb-4 border-b">
        <span>👤 {content.author?.name || "Unknown"}</span>
        <span>
          📅{" "}
          {new Date(content.createdAt).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
        <span>👁️ {content.views || 0} views</span>
        {content.category && (
          <Link
            href={`/category/${content.category.slug}`}
            className="text-primary hover:underline"
          >
            📁 {content.category.name}
          </Link>
        )}
      </div>

      {content.featuredImage && (
        <div className="mb-6 rounded-lg overflow-hidden">
          <img
            src={content.featuredImage}
            alt={content.title}
            className="w-full max-h-[500px] object-cover"
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
        </div>
      )}

      <ArticleContent content={content.content} />

      {content.tags && content.tags.length > 0 && (
        <div className="mt-8 pt-4 border-t">
          <h3 className="font-semibold mb-3">Tags:</h3>
          <div className="flex flex-wrap gap-2">
            {content.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/article?tagId=${encodeURIComponent(tag.id)}`}
                className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm hover:bg-muted/80 transition"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}