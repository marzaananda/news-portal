// frontend/news-mugen/src/components/admin/AppSidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  FolderTree,
  Users,
  LogOut,
  Megaphone,
  Bookmark,
  MessageCircle,
  Bell,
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
  SidebarHeader,
} from "@/components/ui/sidebar";
import UserAvatar from "@/components/ui/UserAvatar";
import { Button } from "@/components/ui/button";

export function AppSidebar({ onLogout }) {
  const { user } = useAuth();
  const pathname = usePathname();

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
    {
      title: "Comments",
      url: "/admin/comments",
      icon: MessageCircle,
    },
    {
      title: "Notification",
      url: "/admin/notifications",
      icon: Bell,
    },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-4">
        <div className="text-lg font-bold">News Admin</div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname === item.url || pathname?.startsWith(item.url + '/');
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className="w-full"
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3">
          <UserAvatar user={user} />
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">
              {user?.name || user?.username}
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
      </SidebarFooter>
    </Sidebar>
  );
}