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
import { useAuth } from "@/context/AuthContext";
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

import UserAvatar from "@/components/ui/UserAvatar";
import { Button } from "@/components/ui/button";

export function AppSidebar({ onLogout }) {
  const { user } = useAuth();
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
        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            <UserAvatar user={user} />

            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">
                {user?.name}
              </p>

              <p className="text-xs text-muted-foreground truncate">
                @{user?.username}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full mt-3"
            onClick={onLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}