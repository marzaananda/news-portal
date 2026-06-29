"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RecentUsers({ users }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {users.slice(0, 5).map((user) => (
            <div
              key={user.id}
              className="flex justify-between items-center"
            >
              <div>
                <p className="font-medium">
                  {user.name}
                </p>

                <p className="text-sm text-muted-foreground">
                  @{user.username}
                </p>
              </div>

              <span
                className={
                  user.isOnline
                    ? "text-green-500"
                    : "text-muted-foreground"
                }
              >
                ●
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}