// frontend/news-mugen/src/app/admin/dashboard/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArticleChart } from "@/components/admin/ArticleChart";
import DashboardStats from "@/components/admin/DashboardStats";
import ArticlesChart from "@/components/admin/ArticlesChart";
import RecentArticles from "@/components/admin/RecentArticles";
import RecentUsers from "@/components/admin/RecentUsers";
import CategoryStats from "@/components/admin/CategoryStats";

export default function AdminDashboard() {
    console.log({
  DashboardStats,
  ArticlesChart,
  RecentArticles,
  RecentUsers,
  CategoryStats,
});
  const router = useRouter();
  const [stats, setStats] = useState({
    articles: 0,
    users: 0,
    categories: 0,
  });

  const [articles, setArticles] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Cek auth langsung dari localStorage
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      console.log("Dashboard - Direct check:", {
        hasToken: !!token,
        hasUser: !!storedUser,
      });

      if (!token || !storedUser) {
        console.log("No auth, redirecting to login");
        router.replace("/login");
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        if (user.role !== "ADMIN") {
          console.log("Not admin, redirecting to home");
          router.replace("/");
          return;
        }

        setIsAdmin(true);
        fetchStats(token);
      } catch (error) {
        console.error("Failed to parse user:", error);
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);

  const fetchStats = async (token) => {
    try {
      const [articlesRes, usersRes, categoriesRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/admin/all`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`),
      ]);

      const [articlesData, usersData, categoriesData] = await Promise.all([
        articlesRes.json(),
        usersRes.json(),
        categoriesRes.json(),
      ]);

      const articlesList = articlesData.data || [];
      const usersList = usersData.data || [];
      const categoriesList = categoriesData.data || [];

      // simpan data lengkap
      setArticles(articlesList);
      setUsers(usersList);
      setCategories(categoriesList);

      // simpan statistik
      setStats({
        articles: articlesList.length,
        users: usersList.length,
        categories: categoriesList.length,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const menuItems = [
    {
      title: "Articles",
      count: stats.articles,
      icon: "📄",
      href: "/admin/articles",
      color: "bg-blue-500",
    },
    {
      title: "Users",
      count: stats.users,
      icon: "👥",
      href: "/admin/users",
      color: "bg-green-500",
    },
    {
      title: "Categories",
      count: stats.categories,
      icon: "📁",
      href: "/admin/category",
      color: "bg-yellow-500",
    },
  ];

  return (
    <div className="space-y-6">
      <DashboardStats stats={stats} />

      <ArticlesChart articles={articles} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentArticles articles={articles} />
        <RecentUsers users={users} />
      </div>

      <CategoryStats categories={categories} />
    </div>
  );
}
