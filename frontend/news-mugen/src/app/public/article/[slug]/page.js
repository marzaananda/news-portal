// frontend/news-mugen/src/app/public/article/[slug]/page.js
"use client";

import { useState, useEffect, use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";

export default function PublicArticleDetail({ params }) {
  // ✅ Cara 2: Unwrap params dengan React.use() di component body
  const resolvedParams = use(params);
  const { slug } = resolvedParams;
  
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/articles/slug/${slug}`
        );
        
        if (!res.ok) {
          if (res.status === 404) {
            setError(true);
            return;
          }
          throw new Error("Failed to fetch article");
        }
        
        const data = await res.json();
        setArticle(data.data);
      } catch (error) {
        console.error("Error fetching article:", error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchArticle();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="text-foreground-500">Loading article...</div>
      </div>
    );
  }

  if (error || !article) {
    return notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/public/article" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Back to articles
      </Link>

      <h1 className="text-3xl md:text-4xl font-bold mb-4">{article.title}</h1>
      
      <div className="flex flex-wrap gap-4 text-sm text-foreground-500 mb-6 pb-4 border-b">
        <span>👤 {article.author?.name}</span>
        <span>📅 {new Date(article.createdAt).toLocaleDateString("id-ID")}</span>
        <span>👁️ {article.views} views</span>
        {article.category && (
          <Link 
            href={`/public/category/${article.category.slug}`}
            className="text-blue-600 hover:underline"
          >
            📁 {article.category.name}
          </Link>
        )}
      </div>

      {article.featuredImage && (
        <img
          src={article.featuredImage}
          alt={article.title}
          className="w-full rounded-lg mb-6"
        />
      )}

      <div className="prose max-w-none">
        <p className="text-foregorund-700 leading-relaxed whitespace-pre-wrap">
          {article.content}
        </p>
      </div>

      {article.tags && article.tags.length > 0 && (
        <div className="mt-6 pt-4 border-t">
          <h3 className="font-semibold mb-2">Tags:</h3>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/public/tag/${tag.slug}`}
                className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-sm hover:bg-gray-200"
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