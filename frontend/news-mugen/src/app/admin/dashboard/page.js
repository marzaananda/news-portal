// frontend/news-mugen/src/app/admin/dashboard/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    articles: 0,
    users: 0,
    categories: 0,
  });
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
      // Fetch articles
      const articlesRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/articles/admin/all`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const articlesData = await articlesRes.json();

      // Fetch users
      const usersRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const usersData = await usersRes.json();

      // Fetch categories
      const categoriesRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/categories`,
      );
      const categoriesData = await categoriesRes.json();

      setStats({
        articles: articlesData.data?.length || 0,
        users: usersData.data?.length || 0,
        categories: categoriesData.data?.length || 0,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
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
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="
          rounded-xl
          border
          bg-card
          text-card-foreground
          p-6
          shadow-sm
          hover:shadow-md
          transition-all
          hover:-translate-y-1
        "
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">{item.title}</p>

                <p className="text-3xl font-bold mt-2">{item.count}</p>
              </div>

              <div
                className={`
              ${item.color}
              text-white
              w-14
              h-14
              rounded-xl
              flex
              items-center
              justify-center
              text-2xl
            `}
              >
                {item.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
