"use client";

import { User } from "lucide-react";

export default function UserAvatar({ user }) {
    return (
        <button
            className="w-10 h-10 rounded-full border border-neutral-300 bg-white flex items-center justify-center hover:shadow-md transition
      "
        >
            {user?.avatar ? (
                <img
                    src={user.avatar}
                    alt="profile"
                    className="w-full h-full object-cover rounded-full"
                />
            ) : (
                <User size={18} />
            )}
        </button>
    );
}