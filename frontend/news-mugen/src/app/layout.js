// frontend/news-mugen/src/app/layout.js
"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/context/AuthContext";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { AuthHeader } from "@/components/ui/AuthHeader";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Albert_Sans } from "next/font/google";

const albertSans = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert-sans",
});

import "./globals.css";

export default function RootLayout({ children }) {
  const pathname = usePathname();

  // Tentukan header mana yang akan ditampilkan
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminPage = pathname?.startsWith("/admin");

  // Admin page pakai layout sendiri (sudah di admin/layout.js)
  if (isAdminPage) {
    return (
      <html lang="id" className={albertSans.variable}>
        <body className="min-h-screen bg-background text-foreground">
          <ThemeProvider>
            <AuthProvider>{children}</AuthProvider>
          </ThemeProvider>
        </body>
      </html>
    );
  }

  // Auth pages (login/register) pakai header sederhana
  if (isAuthPage) {
    return (
      <html lang="id" className={albertSans.variable}>
        <body className="min-h-screen bg-background text-foreground">
          <ThemeProvider>
            <AuthProvider>
              <AuthHeader />
              <main>{children}</main>
            </AuthProvider>
          </ThemeProvider>
        </body>
      </html>
    );
  }

  // Public pages pakai header lengkap
  return (
    <html lang="id" className={albertSans.variable}>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>
          <AuthProvider>
            <PublicHeader />
            <main>{children}</main>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
