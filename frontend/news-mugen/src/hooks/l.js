// frontend/news-mugen/src/hooks/useRoleRedirect.js
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ROLE_ROUTES } from "@/constants/roles";

export default function useRoleRedirect(user, loading = false) {
  const router = useRouter();

  useEffect(() => {
    // Jangan lakukan apa-apa jika masih loading atau user tidak ada
    if (loading || !user) return;

    const redirectPath = ROLE_ROUTES[user.role];
    
    // Jika tidak ada role yang sesuai, redirect ke home
    if (!redirectPath) {
      router.replace("/");
      return;
    }

    // Redirect ke dashboard sesuai role
    router.replace(redirectPath);
  }, [user, loading, router]);
}