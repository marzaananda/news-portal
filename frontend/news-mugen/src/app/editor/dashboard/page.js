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
        }
      );

      if (!res.ok) throw new Error("Failed to fetch articles");

      const data = await res.json();
      const articles = data.data || [];

      // Hitung stats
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
    PUBLISHED: "text-green-600 bg-green-50",
    DRAFT: "text-yellow-600 bg-yellow-50",
    ARCHIVED: "text-gray-600 bg-gray-50",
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
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Diterbitkan",
      value: stats.published,
      icon: CheckCircle,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Draft",
      value: stats.draft,
      icon: Clock,
      color: "text-yellow-600 bg-yellow-50",
    },
    {
      label: "Total Dilihat",
      value: stats.views,
      icon: Eye,
      color: "text-purple-600 bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Editor</h1>
          <p className="text-sm text-gray-500">Kelola artikel yang Anda tulis</p>
        </div>
        <Link href="/editor/article/create">
          <Button className="gap-2">
            <PlusCircle className="w-4 h-4" />
            Buat Artikel
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-2.5 rounded-full ${stat.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Articles */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Artikel Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : recentArticles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Belum ada artikel</p>
              <Link
                href="/editor/article/create"
                className="text-blue-600 hover:underline text-sm"
              >
                Buat artikel pertama
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentArticles.map((article) => {
                const StatusIcon = statusIcons[article.status] || FileText;
                const statusColor = statusColors[article.status] || "text-gray-600 bg-gray-50";

                return (
                  <Link
                    key={article.id}
                    href={`/editor/article/${article.id}`}
                    className="block p-4 border rounded-lg hover:bg-gray-50 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{article.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                          <span>
                            {new Date(article.createdAt).toLocaleDateString("id-ID")}
                          </span>
                          <span>👁️ {article.views}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${statusColor}`}>
                          <StatusIcon className="w-3 h-3" />
                          {article.status}
                        </span>
                        {article.status === "DRAFT" && (
                          <span className="text-xs text-yellow-600">Belum diterbitkan</span>
                        )}
                        {article.status === "PUBLISHED" && (
                          <span className="text-xs text-green-600">✓ Terbit</span>
                        )}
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