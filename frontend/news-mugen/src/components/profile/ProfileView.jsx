"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileAvatar from "./ProfileAvatar";
import ProfileMenuList from "./ProfileMenuList";

export default function ProfileView() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const token  = localStorage.getItem("token");

    if (!stored || !token) {
      router.replace("/login");
      return;
    }

    try {
      setUser(JSON.parse(stored));
    } catch {
      router.replace("/login");
    }
  }, [router]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-muted/30 flex justify-center py-10 px-4">
      <div className="w-full max-w-md bg-background rounded-2xl shadow-sm border border-border overflow-hidden">
        <ProfileAvatar name={user.name} avatarUrl={user.avatarUrl} />
        <ProfileMenuList user={user} />
      </div>
    </div>
  );
}