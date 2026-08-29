// frontend/news-mugen/src/app/public/article/[slug]/page.js
"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import { notFound, useRouter } from "next/navigation";
import Link from "next/link"; // ✅ TAMBAHKAN INI
import { ArticleContent } from "@/components/admin/article/ArticleContent";
import { Badge } from "@/components/ui/badge";
import { Globe, MapPin, Clock, Zap, CheckCircle } from "lucide-react";

export default function PublicArticleDetail({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { slug } = resolvedParams;
  
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/articles/slug/${slug}`
        );
        
        if (!res.ok) {
          if (res.status === 404) return notFound();
          throw new Error("Failed to fetch content");
        }
        
        const data = await res.json();
        const article = data.data;
        
        setContent(article);
        
        // ✅ Jika konten adalah NEWS dan user mengakses /article, 
        // redirect ke /news/[slug]
        if (article.type === "NEWS") {
          router.replace(`/public/news/${slug}`);
          return;
        }
      } catch (error) {
        console.error(error);
        notFound();
      } finally {
        setLoading(false);
      }
    };
    
    fetchContent();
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

  if (!content) return notFound();

  const isNews = content.type === "NEWS";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back Link */}
      <Link 
        href="/public/article" 
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-6"
      >
        ← Kembali ke Artikel
      </Link>

      {/* Type Badge */}
      <Badge variant={isNews ? "destructive" : "default"} className="mb-4">
        {isNews ? "📰 Berita" : "📄 Artikel"}
      </Badge>

      <h1 className="text-3xl md:text-4xl font-bold mb-4">{content.title}</h1>
      
      {/* Meta Info */}
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6 pb-4 border-b">
        <span>👤 {content.author?.name || "Unknown"}</span>
        <span>📅 {new Date(content.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric"
        })}</span>
        <span>👁️ {content.views || 0} views</span>
        {content.category && (
          <Link 
            href={`/public/category/${content.category.slug}`}
            className="text-primary hover:underline"
          >
            📁 {content.category.name}
          </Link>
        )}
      </div>

      {/* News Additional Info */}
      {isNews && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg mb-6">
          {content.newsSource && (
            <div className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span>{content.newsSource}</span>
            </div>
          )}
          {content.newsLocation && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{content.newsLocation}</span>
            </div>
          )}
          {content.newsDate && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{new Date(content.newsDate).toLocaleDateString("id-ID")}</span>
            </div>
          )}
          {content.isBreaking && (
            <Badge className="bg-red-600 animate-pulse flex items-center gap-1">
              <Zap className="h-3 w-3" />
              BREAKING
            </Badge>
          )}
          {content.isVerified && (
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              <CheckCircle className="h-3 w-3 mr-1" />
              Terverifikasi
            </Badge>
          )}
        </div>
      )}

      {/* Featured Image */}
      {content.featuredImage && (
        <div className="mb-6 rounded-lg overflow-hidden">
          <img
            src={content.featuredImage}
            alt={content.title}
            className="w-full max-h-[500px] object-cover"
            onError={(e) => (e.target.style.display = "none")}
          />
        </div>
      )}

      {/* Content */}
      <ArticleContent content={content.content} />

      {/* Tags */}
      {content.tags && content.tags.length > 0 && (
        <div className="mt-8 pt-4 border-t">
          <h3 className="font-semibold mb-3">Tags:</h3>
          <div className="flex flex-wrap gap-2">
            {content.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/public/tag/${tag.slug}`}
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