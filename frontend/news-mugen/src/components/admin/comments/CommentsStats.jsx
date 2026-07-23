// src/components/admin/comments/CommentsStats.jsx
"use client";

import { 
  MessageSquare, 
  CheckCircle, 
  Flag, 
  XCircle,
  Loader2
} from "lucide-react";

export default function CommentsStats({ stats }) {
  // ✅ Tampilkan loading jika stats belum ada
  if (!stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-card border rounded-lg p-3 md:p-4 animate-pulse">
            <div className="h-4 bg-muted rounded w-16 mb-2" />
            <div className="h-6 bg-muted rounded w-12" />
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      label: "Total",
      value: stats.total || 0,
      icon: MessageSquare,
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    },
    {
      label: "Published",
      value: stats.published || 0,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    },
    {
      label: "Flagged",
      value: stats.flagged || 0,
      icon: Flag,
      color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    },
    {
      label: "Hidden",
      value: stats.hidden || 0,
      icon: XCircle,
      color: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="bg-card border rounded-lg p-3 md:p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs md:text-sm text-muted-foreground">
                {stat.label}
              </p>
              <div className={`p-2 rounded-full ${stat.color}`}>
                <Icon className="h-3 w-3 md:h-4 md:w-4" />
              </div>
            </div>
            <p className="text-lg md:text-2xl font-bold mt-1">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}