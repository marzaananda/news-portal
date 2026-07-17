// frontend/news-mugen/src/components/editor/EditorSidebar.jsx
"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Newspaper,
  PlusCircle,
  User,
  LogOut,
} from "lucide-react";

export function EditorSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const menus = [
    {
      title: "Dashboard",
      href: "/editor/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "My Articles",
      href: "/editor/article",
      icon: Newspaper,
    },
    {
      title: "Create Article",
      href: "/editor/article/create",
      icon: PlusCircle,
    },
    {
      title: "Profile",
      href: "/settings/profile",
      icon: User,
    },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="w-64 border-r bg-background h-screen flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <h2 className="font-bold text-xl">
          News Editor
        </h2>
      </div>

      {/* Menu */}
      <div className="flex-1 px-3 py-2 space-y-1">
        {menus.map((menu) => {
          const Icon = menu.icon;
          const active =
            pathname === menu.href ||
            (menu.href !== "/editor/dashboard" &&
              pathname.startsWith(menu.href));

          return (
            <Link
              key={menu.href}
              href={menu.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                active
                  ? "bg-muted font-medium"
                  : "hover:bg-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
              {menu.title}
            </Link>
          );
        })}
      </div>

      {/* Logout */}
      <div className="border-t p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-red-500 hover:bg-muted transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}