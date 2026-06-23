"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Newspaper,
  FolderTree,
  Users,
  LogOut,
  Megaphone,
  Bookmark,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function AppSidebar({ onLogout }) {
  const items = [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Articles",
      url: "/admin/articles",
      icon: Newspaper,
    },
    {
      title: "Categories",
      url: "/admin/category",
      icon: FolderTree,
    },
    {
      title: "Users",
      url: "/admin/users",
      icon: Users,
    },
    {
      title: "Tags",
      url: "/admin/tags",
      icon: Bookmark,
    },
    {
      title: "Reports",
      url: "/admin/reports",
      icon: Megaphone,
    },
  ];

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>

            <div className="px-4 py-4 text-lg font-bold">
              News Admin
            </div>

            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>

          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3 py-2 text-red-500"
        >
          <LogOut size={16} />
          Logout
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}