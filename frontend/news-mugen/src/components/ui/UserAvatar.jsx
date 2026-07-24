// frontend/news-mugen/src/components/ui/UserAvatar.jsx
"use client";

import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function UserAvatar({ user: propUser, className }) {
    const { user: authUser } = useAuth();
    const user = propUser || authUser;

    if (!user) {
        return (
            <Avatar className={`h-9 w-9 ${className || ""}`}>
                <AvatarFallback className="bg-muted text-muted-foreground">
                    ?
                </AvatarFallback>
            </Avatar>
        );
    }

    const initials = user.name
        ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
        : user.username?.charAt(0).toUpperCase() || "?";

    return (
        <Avatar className={`h-9 w-9 ${className || ""}`}>
            <AvatarImage src={user.avatar} alt={user.name || user.username} />
            <AvatarFallback className="bg-primary/10 text-primary">
                {initials}
            </AvatarFallback>
        </Avatar>
    );
}