"use client";

import { User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
export default function UserAvatar({ user }) {
    return (
        <button
            className="w-10 h-10 rounded-full border border-neutral-300 bg-background flex items-center justify-center hover:shadow-md transition
      "
        >
            {user?.avatar ? (
                <img
                    name={user?.name}
                    image={user?.avatar}
                    alt="profile"
                    className="w-full h-full object-cover rounded-full"
                />
            ) : (
                <User size={18} />
            )}
        </button>
    );
}