// src/components/admin/AdminHeader.jsx

"use client";

import { Bell } from "lucide-react";

export default function AdminHeader({ user }) {
  return (
    <header className="h-16 border-b bg-background flex items-center justify-between px-6">
      <h1 className="font-semibold">
        Admin Dashboard
      </h1>

      <div className="flex items-center gap-4">
        <Bell className="w-5 h-5" />

        <span>
          {user?.username}
        </span>
      </div>
    </header>
  );
}