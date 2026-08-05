// frontend/news-mugen/src/components/layout/PublicHeader.jsx
"use client";

import { useEffect, useState } from "react";
import { Menu, X, User, LogOut, Settings, LayoutDashboard, PenSquare } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import UserAvatar from "@/components/ui/UserAvatar";
import SearchButton from "@/components/ui/SearchButton";
import NavLink from "@/components/ui/NavLink";
import MobileMenu from "@/components/ui/MobileMenu";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { NotificationModal } from "@/components/notifications/NotificationModal"; // ✅ Import
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, token } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNav, setShowNav] = useState(true);
  const [lastScroll, setLastScroll] = useState(0);

  const navItems = [
    {
      name: "Home",
      href: "/",
    },
    {
      name: "Article",
      href: "/public/article",
    },
    {
      name: "News",
      href: "/public/news",
    },
    {
      name: "Contact",
      href: "/contact",
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;

      if (current > lastScroll && current > 80) {
        setShowNav(false);
      } else {
        setShowNav(true);
      }

      setLastScroll(current);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScroll]);

  const handleLogout = async () => {
    try {
      // Update online status ke false
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/online-status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isOnline: false }),
        });
      }

      await logout();
      toast.success("Logged out successfully");
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  // Tentukan dashboard URL berdasarkan role
  const getDashboardUrl = () => {
    if (user?.role === "ADMIN") return "/admin/dashboard";
    if (user?.role === "EDITOR") return "/editor/dashboard";
    return "/user/dashboard";
  };

  return (
    <>
      <header className={`fixed left-0 right-0 z-50 transition-all duration-300 ${showNav ? "translate-y-0" : "-translate-y-32"}`}>
        <div className="px-4 sm:px-6">
          <div className="max-w-5xl mx-auto mt-4 bg-[#F7F7FA]/90 backdrop-blur-md border border-neutral-200 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] px-5 lg:px-8 h-[72px] flex items-center justify-between">
            {/* Left */}
            <div className="flex items-center gap-5">
              {/* ✅ User Avatar dengan Dropdown */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="cursor-pointer hover:opacity-80 transition">
                      <UserAvatar user={user} className="h-9 w-9" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.name || user.username}</span>
                        <span className="text-xs text-muted-foreground">@{user.username}</span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    
                    {/* Profile */}
                    <DropdownMenuItem asChild>
                      <a href="/settings/profile" className="cursor-pointer flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>Profile</span>
                      </a>
                    </DropdownMenuItem>
                    
                    {/* Dashboard - sesuai role */}
                    <DropdownMenuItem asChild>
                      <a href={getDashboardUrl()} className="cursor-pointer flex items-center gap-2">
                        <LayoutDashboard className="h-4 w-4" />
                        <span>Dashboard</span>
                      </a>
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    {/* Logout */}
                    <DropdownMenuItem 
                      onClick={handleLogout}
                      className="cursor-pointer text-red-600 focus:text-red-600 flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <button className="cursor-pointer hover:opacity-80 transition">
                  <UserAvatar />
                </button>
              )}

              <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <NavLink key={item.href} href={item.href}>
                  {item.name}
                </NavLink>
              ))}
            </nav>

            {/* Right */}
            <div className="flex items-center gap-2">
              {/* ✅ Notification Bell - User (hanya jika login) */}
              {user && <NotificationModal role="user" />}
              
              <ThemeToggle />
              <SearchButton />
            </div>
          </div>

          <MobileMenu open={mobileOpen} navItems={navItems} pathname={pathname} onClose={() => setMobileOpen(false)} />
        </div>
      </header>

      {/* Spacer */}
      <div className="h-[100px]" />
    </>
  );
}