// frontend/news-mugen/src/components/admin/users/UsersStats.jsx
"use client";

import { Card, CardContent } from "@/components/ui/card";

export default function UsersStats({ users, total }) {
  const stats = {
    total: total || users.length,
    pending: users.filter((u) => u.upgradeRequestStatus === "PENDING").length,
    active: users.filter((u) => u.isActive).length,
    inactive: users.filter((u) => !u.isActive).length,
  };

  const statCards = [
    { label: "Total Users", value: stats.total },
    { label: "Pending Requests", value: stats.pending },
    { label: "Active Users", value: stats.active },
    { label: "Inactive Users", value: stats.inactive },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}