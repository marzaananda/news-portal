// components/admin/reports/reportStats.js
"use client";

import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Flag,
  Clock,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertOctagon,
} from "lucide-react";

const STAT_CONFIG = [
  {
    key: "total",
    label: "Total Laporan",
    icon: Flag,
    iconClass: "text-muted-foreground",
    bgClass: "bg-muted/50",
  },
  {
    key: "pending",
    label: "Pending",
    icon: Clock,
    iconClass: "text-amber-500",
    bgClass: "bg-amber-50 dark:bg-amber-950/30",
  },
  {
    key: "reviewing",
    label: "Reviewing",
    icon: Eye,
    iconClass: "text-blue-500",
    bgClass: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    key: "resolved",
    label: "Resolved",
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
    bgClass: "bg-emerald-50 dark:bg-emerald-950/30",
  },
  {
    key: "rejected",
    label: "Rejected",
    icon: XCircle,
    iconClass: "text-red-500",
    bgClass: "bg-red-50 dark:bg-red-950/30",
  },
  {
    key: "escalated",
    label: "Escalated",
    icon: AlertCircle,
    iconClass: "text-purple-500",
    bgClass: "bg-purple-50 dark:bg-purple-950/30",
  },
  {
    key: "urgent",
    label: "Urgent",
    icon: AlertOctagon,
    iconClass: "text-rose-500",
    bgClass: "bg-rose-50 dark:bg-rose-950/30",
  },
];

function StatCard({ config, stats, loading }) {
  const Icon = config.icon;
  const value = loading ? null : stats?.[config.key] ?? 0;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <Skeleton className="h-3 w-20 mb-2" />
          <Skeleton className="h-7 w-12" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {config.label}
            </p>
            <p className="text-2xl font-bold mt-1.5">{value}</p>
          </div>
          <div className={`p-2.5 rounded-full ${config.bgClass}`}>
            <Icon className={`w-4 h-4 ${config.iconClass}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReportStats({ stats, loading }) {
  // Debug log
  useEffect(() => {
    console.log("ReportStats - stats:", stats);
  }, [stats]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
      {STAT_CONFIG.map((config) => (
        <StatCard
          key={config.key}
          config={config}
          stats={stats}
          loading={loading}
        />
      ))}
    </div>
  );
}