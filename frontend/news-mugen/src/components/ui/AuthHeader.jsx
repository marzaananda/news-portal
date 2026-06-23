// frontend/news-mugen/src/components/layout/AuthHeader.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AuthHeader() {
  const pathname = usePathname();
  const isLogin = pathname === "/login";
  const isRegister = pathname === "/register";

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            News Portal
          </Link>
          
          <div className="flex gap-4">
            {isLogin ? (
              <Link href="/register" className="text-gray-600 hover:text-blue-600">
                Create Account
              </Link>
            ) : isRegister ? (
              <Link href="/login" className="text-gray-600 hover:text-blue-600">
                Already have account? Login
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}