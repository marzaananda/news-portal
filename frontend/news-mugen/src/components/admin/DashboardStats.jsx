"use client";

import {
  FileText,
  Users,
  FolderTree,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

export default function DashboardStats({ stats }) {
  const items = [
    {
      title: "Articles",
      value: stats.articles,
      icon: FileText,
    },
    {
      title: "Users",
      value: stats.users,
      icon: Users,
    },
    {
      title: "Categories",
      value: stats.categories,
      icon: FolderTree,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((item) => (
        <Card key={item.title}>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                {item.title}
              </p>

              <p className="text-3xl font-bold">
                {item.value}
              </p>
            </div>

            <item.icon className="h-8 w-8 text-muted-foreground" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}