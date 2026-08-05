// frontend/news-mugen/src/components/notifications/NotificationList.jsx
"use client";

import { useState } from "react";
import { NotificationItem } from "./NotificationItem";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Inbox, RefreshCw } from "lucide-react";

export function NotificationList({
  notifications,
  loading,
  onMarkAsRead,
  onDelete,
  onMarkAllRead,
  onRefresh,
  showActions = true,
}) {
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async (id) => {
    setDeleting(id);
    await onDelete(id);
    setDeleting(null);
  };

  if (loading) {
    return (
      <div className="divide-y">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Inbox className="h-12 w-12 text-muted-foreground/50" />
        <p className="text-muted-foreground mt-4">No notifications yet</p>
        <p className="text-sm text-muted-foreground">
          You'll see notifications here when they arrive
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Header with actions */}
      {onMarkAllRead && notifications.some((n) => n.status === "UNREAD") && (
        <div className="flex items-center justify-between p-4 border-b">
          <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
            Mark all as read
          </Button>
          {onRefresh && (
            <Button variant="ghost" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          )}
        </div>
      )}

      {/* List */}
      <div className="divide-y">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onMarkAsRead={onMarkAsRead}
            onDelete={handleDelete}
            showActions={showActions}
          />
        ))}
      </div>
    </div>
  );
}