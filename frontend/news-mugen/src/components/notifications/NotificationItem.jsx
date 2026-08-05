// frontend/news-mugen/src/components/notifications/NotificationItem.jsx
"use client";

import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Check, X, ExternalLink } from "lucide-react";

const typeConfig = {
  // Admin
  ROLE_REQUEST: { icon: "👤", color: "bg-blue-100 text-blue-700", label: "Role Request" },
  ROLE_APPROVED: { icon: "✅", color: "bg-green-100 text-green-700", label: "Role Approved" },
  ROLE_REJECTED: { icon: "❌", color: "bg-red-100 text-red-700", label: "Role Rejected" },
  REPORT_SUBMITTED: { icon: "🚨", color: "bg-red-100 text-red-700", label: "Report" },
  REPORT_RESOLVED: { icon: "✅", color: "bg-green-100 text-green-700", label: "Report Resolved" },
  CONTENT_FLAGGED: { icon: "⚠️", color: "bg-yellow-100 text-yellow-700", label: "Flagged" },
  NEW_USER_REGISTERED: { icon: "🎉", color: "bg-blue-100 text-blue-700", label: "New User" },

  // Editor
  ARTICLE_APPROVED: { icon: "✅", color: "bg-green-100 text-green-700", label: "Article Approved" },
  ARTICLE_REJECTED: { icon: "❌", color: "bg-red-100 text-red-700", label: "Article Rejected" },
  ARTICLE_NEEDS_REVISION: { icon: "📝", color: "bg-yellow-100 text-yellow-700", label: "Needs Revision" },
  ARTICLE_PUBLISHED: { icon: "📰", color: "bg-green-100 text-green-700", label: "Published" },

  // User
  COMMENT_REPLY: { icon: "💬", color: "bg-blue-100 text-blue-700", label: "Reply" },
  COMMENT_LIKE: { icon: "❤️", color: "bg-red-100 text-red-700", label: "Like" },
  MENTION: { icon: "📝", color: "bg-purple-100 text-purple-700", label: "Mention" },
  ARTICLE_COMMENT: { icon: "💬", color: "bg-blue-100 text-blue-700", label: "Comment" },
  SYSTEM_ANNOUNCEMENT: { icon: "📢", color: "bg-gray-100 text-gray-700", label: "Announcement" },
};

const priorityColors = {
  LOW: "bg-gray-100 text-gray-600",
  MEDIUM: "bg-blue-100 text-blue-600",
  HIGH: "bg-orange-100 text-orange-600",
  URGENT: "bg-red-100 text-red-600",
};

export function NotificationItem({
  notification,
  onMarkAsRead,
  onDelete,
  showActions = true,
}) {
  const config = typeConfig[notification.type] || {
    icon: "📌",
    color: "bg-gray-100 text-gray-700",
    label: notification.type || "Notification",
  };

  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
    locale: id,
  });

  const handleClick = () => {
    if (notification.status === "UNREAD" && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  return (
    <div
      className={cn(
        "group relative p-4 border-b transition-colors hover:bg-muted/50 cursor-pointer",
        notification.status === "UNREAD" && "bg-muted/20"
      )}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5">
          <span className="text-2xl">{config.icon}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium flex items-center gap-2">
                {notification.title}
                {notification.status === "UNREAD" && (
                  <span className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                )}
              </p>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                {notification.message}
              </p>
            </div>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
            <span className="text-muted-foreground">{timeAgo}</span>
            
            {/* Priority badge */}
            {notification.priority && notification.priority !== "LOW" && (
              <span className={cn(
                "px-1.5 py-0.5 rounded text-[10px] font-medium",
                priorityColors[notification.priority] || priorityColors.MEDIUM
              )}>
                {notification.priority}
              </span>
            )}

            {/* Type label */}
            <span className={cn(
              "px-1.5 py-0.5 rounded text-[10px] font-medium",
              config.color
            )}>
              {config.label}
            </span>
          </div>
        </div>

        {/* Actions - Hover */}
        {showActions && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {notification.status === "UNREAD" && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead?.(notification.id);
                }}
                title="Mark as read"
              >
                <Check className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(notification.id);
              }}
              title="Delete"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
            {notification.link && (
              <Link
                href={notification.link}
                target="_blank"
                onClick={(e) => e.stopPropagation()}
                className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-muted"
                title="Open"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}