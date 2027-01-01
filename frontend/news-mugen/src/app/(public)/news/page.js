// frontend/news-mugen/src/app/public/news/page.js
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Newspaper, Globe, MapPin, Clock, Zap } from "lucide-react";

export default function PublicNewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/articles?status=PUBLISHED&type=NEWS&limit=20`
        );
        if (res.ok) {
          const data = await res.json();
          setNews(data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch news:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Berita Terkini</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-video rounded-lg" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Newspaper className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">Berita Terkini</h1>
      </div>

      {news.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Belum ada berita</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <Link
              key={item.id}
              href={`/public/news/${item.slug}`}
              className="group block border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Image */}
              {item.featuredImage && (
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={item.featuredImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.isBreaking && (
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-red-600 animate-pulse">
                        <Zap className="h-3 w-3 mr-1" />
                        BREAKING
                      </Badge>
                    </div>
                  )}
                </div>
              )}

              <div className="p-4 space-y-2">
                <h3 className="font-bold text-lg line-clamp-2 group-hover:text-primary transition">
                  {item.title}
                </h3>
                
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {item.excerpt || item.content?.substring(0, 150)}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-2 border-t">
                  {item.newsSource && (
                    <span className="flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {item.newsSource}
                    </span>
                  )}
                  {item.newsLocation && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {item.newsLocation}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(item.newsDate || item.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}