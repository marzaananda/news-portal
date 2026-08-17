// frontend/news-mugen/src/app/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Flame,
  Clock,
  TrendingUp,
  Star,
  ChevronRight,
  Newspaper,
} from "lucide-react";

// ============================================================
//  SKELETON LOADERS
// ============================================================

function HeroSkeleton() {
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-20 w-28 flex-shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-44 w-full rounded-lg" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

// ============================================================
//  SECTION HEADER
// ============================================================

function SectionHeader({ icon: Icon, title, href }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5" />
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Lihat semua <ChevronRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

// ============================================================
//  ARTICLE CARDS
// ============================================================

function HeroCard({ article }) {
  return (
    <Link href={`/public/article/${article.slug}`} className="group block">
      <div className="relative h-72 rounded-xl overflow-hidden bg-muted">
        {article.featuredImage ? (
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Newspaper className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <Badge variant="secondary" className="mb-2 text-xs">
            {article.category?.name ?? "Umum"}
          </Badge>
          <h3 className="text-white font-bold text-xl leading-tight line-clamp-2 group-hover:underline underline-offset-2">
            {article.title}
          </h3>
          <p className="text-white/70 text-xs mt-1">
            {article.author?.name} ·{" "}
            {new Date(article.publishedAt ?? article.createdAt).toLocaleDateString(
              "id-ID",
              { day: "numeric", month: "long", year: "numeric" }
            )}
          </p>
        </div>
      </div>
    </Link>
  );
}

function SideCard({ article }) {
  return (
    <Link href={`/public/article/${article.slug}`} className="group flex gap-3">
      <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
        {article.featuredImage ? (
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Newspaper className="h-6 w-6 text-muted-foreground/30" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <Badge variant="outline" className="text-[10px] mb-1">
          {article.category?.name ?? "Umum"}
        </Badge>
        <p className="text-sm font-medium leading-snug line-clamp-2 group-hover:underline underline-offset-1">
          {article.title}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1">
          {new Date(article.publishedAt ?? article.createdAt).toLocaleDateString(
            "id-ID",
            { day: "numeric", month: "short" }
          )}
        </p>
      </div>
    </Link>
  );
}

function GridCard({ article, rank }) {
  return (
    <Link href={`/public/article/${article.slug}`} className="group block">
      <div className="relative h-44 rounded-lg overflow-hidden bg-muted mb-3">
        {article.featuredImage ? (
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Newspaper className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}
        {rank && (
          <div className="absolute top-2 left-2 h-6 w-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
            {rank}
          </div>
        )}
      </div>
      <Badge variant="outline" className="text-[10px] mb-1">
        {article.category?.name ?? "Umum"}
      </Badge>
      <p className="text-sm font-semibold leading-snug line-clamp-2 group-hover:underline underline-offset-1">
        {article.title}
      </p>
      <p className="text-[11px] text-muted-foreground mt-1">
        {article.author?.name} ·{" "}
        {new Date(article.publishedAt ?? article.createdAt).toLocaleDateString(
          "id-ID",
          { day: "numeric", month: "short", year: "numeric" }
        )}
      </p>
    </Link>
  );
}

// ============================================================
//  MAIN PAGE
// ============================================================

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (_) {
        // ignore
      }
    }
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles?status=PUBLISHED&limit=20`
      );
      if (!res.ok) throw new Error("Failed to fetch articles");
      const json = await res.json();
      setArticles(json.data || []);
    } catch (_) {
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== DERIVE SECTIONS =====
  const hero = articles[0];
  const side = articles.slice(1, 5);
  const latest = articles.slice(0, 6);
  const viral = [...articles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 4);
  const featured = articles.filter((a) => a.isFeatured).slice(0, 4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ===== BREAKING NEWS TICKER ===== */}
      <div className="border-b bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-3 text-xs">
          <span className="font-bold uppercase tracking-wider flex-shrink-0">
            Breaking
          </span>
          <Separator orientation="vertical" className="h-3 bg-background/40" />
          <p className="truncate opacity-80">
            {articles[0]?.title ?? "Memuat berita terbaru..."}
          </p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-12">
        {/* ===== HERO + SIDE ===== */}
        <section>
          <SectionHeader icon={Star} title="Pilihan Editor" href="/public/article" />
          {loading ? (
            <HeroSkeleton />
          ) : hero ? (
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <HeroCard article={hero} />
              </div>
              <div className="space-y-4">
                {side.map((a) => (
                  <SideCard key={a.id} article={a} />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <Separator />

        {/* ===== TERBARU ===== */}
        <section>
          <SectionHeader icon={Clock} title="Terbaru" href="/public/article" />
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latest.map((a) => (
                <GridCard key={a.id} article={a} />
              ))}
            </div>
          )}
        </section>

        <Separator />

        {/* ===== VIRAL & FEATURED (SIDE BY SIDE) ===== */}
        <div className="grid lg:grid-cols-2 gap-10">
          {/* Viral */}
          <section>
            <SectionHeader icon={Flame} title="Viral" href="/public/article" />
            {loading ? (
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {viral.map((a, i) => (
                  <GridCard key={a.id} article={a} rank={i + 1} />
                ))}
              </div>
            )}
          </section>

          {/* Featured */}
          {(loading || featured.length > 0) && (
            <section>
              <SectionHeader icon={TrendingUp} title="Featured" href="/public/article" />
              {loading ? (
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <CardSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {featured.map((a) => (
                    <GridCard key={a.id} article={a} />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        {/* ===== CTA ===== */}
        {!user && (
          <>
            <Separator />
            <section className="rounded-xl border bg-muted/40 p-8 text-center space-y-4">
              <h2 className="text-2xl font-bold">Bergabung sebagai Penulis</h2>
              <p className="text-muted-foreground text-sm max-w-md mx-auto">
                Daftarkan diri, ajukan upgrade ke Editor, dan mulai bagikan
                tulisanmu kepada ribuan pembaca.
              </p>
              <div className="flex justify-center gap-3">
                <Button asChild variant="outline">
                  <Link href="/public/article">Baca Artikel</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Daftar Sekarang</Link>
                </Button>
              </div>
            </section>
          </>
        )}
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} News Portal. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/public/article" className="hover:text-foreground transition-colors">
              Artikel
            </Link>
            <Link href="/settings/profile" className="hover:text-foreground transition-colors">
              Profil
            </Link>
            <Link href="/login" className="hover:text-foreground transition-colors">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}