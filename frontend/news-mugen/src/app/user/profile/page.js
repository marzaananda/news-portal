// frontend/news-mugen/src/app/user/profile/page.js
"use client";

import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Calendar, Shield } from "lucide-react";

export default function UserProfilePage() {
  const { user } = useAuth();

  const roleColors = {
    USER: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    EDITOR: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    ADMIN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal information
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar & Name */}
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="text-2xl">
                {user?.name?.charAt(0) || user?.username?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-semibold">{user?.name || user?.username}</h2>
              <p className="text-sm text-muted-foreground">@{user?.username}</p>
              <Badge className={roleColors[user?.role] || "bg-gray-100"}>
                {user?.role || "USER"}
              </Badge>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span>Role: {user?.role || "USER"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }) : "—"}</span>
            </div>
          </div>

          {/* Bio */}
          {user?.bio && (
            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground">Bio</p>
              <p className="mt-1">{user.bio}</p>
            </div>
          )}

          {/* Upgrade to Editor */}
          {user?.role === "USER" && (
            <div className="border-t pt-4">
              <div className="bg-muted/30 rounded-lg p-4">
                <h3 className="font-medium">Want to become an Editor?</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Contact admin to upgrade your role and start writing articles.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}