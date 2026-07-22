// frontend/news-mugen/src/app/editor/dashboard/page.js
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FileText,
  PlusCircle,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  Loader2,
} from "lucide-react";

export default function EditorDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    views: 0,
  });
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyArticles();
  }, []);

  const fetchMyArticles = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/my/articles`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch articles");

      const data = await res.json();
      const articles = data.data || [];

      const stats = {
        total: articles.length,
        published: articles.filter((a) => a.status === "PUBLISHED").length,
        draft: articles.filter((a) => a.status === "DRAFT").length,
        archived: articles.filter((a) => a.status === "ARCHIVED").length,
        views: articles.reduce((sum, a) => sum + (a.views || 0), 0),
      };

      setStats(stats);
      setRecentArticles(articles.slice(0, 5));
    } catch (error) {
      console.error("Failed to fetch articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    PUBLISHED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    DRAFT: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    ARCHIVED: "bg-muted text-muted-foreground",
  };
  
  const statusIcons = {
    PUBLISHED: CheckCircle,
    DRAFT: Clock,
    ARCHIVED: AlertCircle,
  };

  const statCards = [
    {
      label: "Total Artikel",
      value: stats.total,
      icon: FileText,
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    },
    {
      label: "Diterbitkan",
      value: stats.published,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    },
    {
      label: "Draft",
      value: stats.draft,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    },
    {
      label: "Total Dilihat",
      value: stats.views,
      icon: Eye,
      color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="w-full sm:w-auto">
          <h1 className="text-xl md:text-2xl lg:text-3xl font-bold tracking-tight">
            Dashboard Editor
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
            Kelola artikel yang Anda tulis
          </p>
        </div>
        <Link href="/editor/article/create" className="w-full sm:w-auto">
          <Button className="gap-2 w-full sm:w-auto">
            <PlusCircle className="w-4 h-4" />
            <span className="hidden xs:inline">Buat Artikel</span>
            <span className="xs:hidden">Buat</span>
          </Button>
        </Link>
      </div>

      {/* Stats - Responsive Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                      {stat.label}
                    </p>
                    <p className="text-lg sm:text-xl md:text-2xl font-bold mt-0.5 truncate">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-2 sm:p-2.5 rounded-full flex-shrink-0 ${stat.color}`}>
                    <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Articles */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg flex items-center justify-between">
            <span>Artikel Terbaru</span>
            {recentArticles.length > 0 && (
              <Link 
                href="/editor/article" 
                className="text-xs sm:text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                Lihat semua
                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </Link>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          {recentArticles.length === 0 ? (
            <div className="text-center py-8 sm:py-12 text-muted-foreground">
              <FileText className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 opacity-30" />
              <p className="text-sm sm:text-base">Belum ada artikel</p>
              <Link
                href="/editor/article/create"
                className="text-blue-600 hover:underline text-xs sm:text-sm mt-2 inline-block"
              >
                Buat artikel pertama →
              </Link>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {recentArticles.map((article) => {
                const StatusIcon = statusIcons[article.status] || FileText;
                const statusColor = statusColors[article.status] || "text-gray-600 bg-gray-50";

                return (
                  <Link
                    key={article.id}
                    href={`/editor/article/${article.id}`}
                    className="block p-3 sm:p-4 border border-border rounded-lg hover:bg-muted/40 transition-colors group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm sm:text-base truncate group-hover:text-primary transition-colors">
                          {article.title || "Untitled"}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1 text-xs sm:text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(article.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {article.views || 0}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] sm:text-xs flex items-center gap-1 ${statusColor}`}
                        >
                          <StatusIcon className="w-2.5 h-2.5" />
                          <span className="hidden xs:inline">{article.status}</span>
                          <span className="xs:hidden">
                            {article.status === "PUBLISHED" ? "Pub" : 
                             article.status === "DRAFT" ? "Draft" : "Arch"}
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}