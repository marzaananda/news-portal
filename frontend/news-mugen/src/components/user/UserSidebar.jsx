// frontend/news-mugen/src/components/user/UserSidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
    User,
    BookOpen,
    History,
    Settings,
    LogOut,
    X,
    Home,
    MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function UserSidebar({ onClose }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    // frontend/news-mugen/src/components/admin/AppSidebar.jsx
    const items = [
        { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
        { title: "Articles", url: "/admin/articles", icon: Newspaper },
        { title: "Categories", url: "/admin/category", icon: FolderTree },
        { title: "Users", url: "/admin/users", icon: Users },
        { title: "Tags", url: "/admin/tags", icon: Bookmark },
        { title: "Reports", url: "/admin/reports", icon: Megaphone },
        { title: "Comments", url: "/admin/comments", icon: MessageCircle },
        { title: "Profile", url: "/settings/profile", icon: UserCircle }, // ✅ Arahkan ke settings/profile
    ];

    const handleLogout = async () => {
        await logout();
        window.location.href = "/login";
    };

    return (
        <div className="flex h-full flex-col bg-background">
            {/* Header */}
            <div className="flex h-16 items-center justify-between border-b px-4">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">U</span>
                    </div>
                    <span className="font-bold text-lg">User Panel</span>
                </div>
                {onClose && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="lg:hidden h-8 w-8"
                        onClick={onClose}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </div>

            {/* Menu */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                <Link
                    href="/"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted transition-colors"
                    onClick={onClose}
                >
                    <Home className="h-4 w-4" />
                    <span>Home</span>
                </Link>

                {menuItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="border-t p-4 space-y-2">
                <div className="flex items-center gap-3 px-2 py-1.5">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                            {user?.name || user?.username}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                            @{user?.username}
                        </p>
                    </div>
                </div>
                <Button
                    variant="outline"
                    className="w-full justify-start gap-2"
                    onClick={handleLogout}
                >
                    <LogOut className="h-4 w-4" />
                    Logout
                </Button>
            </div>
        </div>
    );
}