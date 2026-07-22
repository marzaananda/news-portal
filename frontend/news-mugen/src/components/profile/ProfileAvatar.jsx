"use client";

import Image from "next/image";
import { User } from "lucide-react";

export default function ProfileAvatar({ name, avatarUrl }) {
  return (
    <div className="flex flex-col items-center gap-3 pt-10 pb-6 border-b border-border">
      <div className="relative w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden ring-2 ring-border">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={name ?? "Avatar"}
            fill
            className="object-cover"
          />
        ) : (
          <User className="w-10 h-10 text-muted-foreground" />
        )}
      </div>
      <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
        Edit
      </button>
    </div>
  );
}