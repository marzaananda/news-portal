// frontend/news-mugen/src/components/notifications/NotificationModal.jsx
"use client";

import { useNotifications } from "@/hooks/useNotifications";
import { NotificationList } from "./NotificationList";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, BellRing, Inbox } from "lucide-react";
import Link from "next/link";

export function NotificationModal({ role = "user" }) {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    fetchNotifications,
  } = useNotifications();

  // ✅ Filter untuk admin (semua notifikasi admin)
  const adminTypes = [
    "ROLE_REQUEST",
    "ROLE_APPROVED",
    "ROLE_REJECTED",
    "REPORT_SUBMITTED",
    "REPORT_RESOLVED",
    "CONTENT_FLAGGED",
    "NEW_USER_REGISTERED",
  ];

  // ✅ Filter berdasarkan role
  const filteredNotifications = role === "admin"
    ? notifications.filter((n) => adminTypes.includes(n.type))
    : notifications;

  const unreadFiltered = filteredNotifications.filter((n) => n.status === "UNREAD");
  const displayUnreadCount = role === "admin" ? unreadFiltered.length : unreadCount;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          {displayUnreadCount > 0 ? (
            <>
              <BellRing className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-white flex items-center justify-center">
                {displayUnreadCount > 9 ? "9+" : displayUnreadCount}
              </span>
            </>
          ) : (
            <Bell className="h-5 w-5" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] max-h-[500px] p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h4 className="font-semibold flex items-center gap-2">
            Notifications
            {displayUnreadCount > 0 && (
              <span className="text-xs bg-muted px-2 py-0.5 rounded-full">
                {displayUnreadCount} unread
              </span>
            )}
          </h4>
          
          {/* ✅ Link ke halaman notifikasi (khusus admin) */}
          {role === "admin" && (
            <Link href="/admin/notifications">
              <Button variant="ghost" size="sm" className="text-xs">
                View all
              </Button>
            </Link>
          )}
        </div>

        <div className="overflow-y-auto max-h-[400px]">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Inbox className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mt-2">No notifications</p>
            </div>
          ) : (
            <NotificationList
              notifications={filteredNotifications.slice(0, 10)}
              loading={loading}
              onMarkAsRead={markAsRead}
              onDelete={deleteNotification}
              onMarkAllRead={markAllAsRead}
              onRefresh={fetchNotifications}
              showActions={role === "admin"}
            />
          )}
        </div>

        {/* ✅ Footer dengan "View all" untuk user/editor */}
        {role !== "admin" && filteredNotifications.length > 0 && (
          <div className="border-t p-2 text-center">
            <Link 
              href={role === "editor" ? "/editor/notifications" : "/user/notifications"}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              View all notifications →
            </Link>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}