"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ROLE_ROUTES } from "@/constants/roles";

export default function useRoleRedirect(user, loading = false) {
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) return;

    const redirectPath = ROLE_ROUTES[user.role];

    if (redirectPath) {
      router.replace(redirectPath);
    }
  }, [user, loading, router]);
}