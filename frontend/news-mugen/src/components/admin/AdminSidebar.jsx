// src/components/admin/AdminSidebar.jsx

"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Newspaper,
  FolderOpen,
  Tags,
  Users,
  FileText,
} from "lucide-react";

export default function AdminSidebar() {
  const menus = [
    {
      title: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Articles",
      href: "/admin/articles",
      icon: Newspaper,
    },
    {
      title: "Categories",
      href: "/admin/category",
      icon: FolderOpen,
    },
    {
      title: "Tags",
      href: "/admin/tags",
      icon: Tags,
    },
    {
      title: "Users",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Reports",
      href: "/admin/reports",
      icon: FileText,
    },
  ];

  return (
    <div className="w-64 border-r bg-background h-screen">
      <div className="p-6">
        <h2 className="font-bold text-xl">
          News Admin
        </h2>
      </div>

      <div className="px-3">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <Link
              key={menu.href}
              href={menu.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted"
            >
              <Icon className="h-4 w-4" />
              {menu.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
}