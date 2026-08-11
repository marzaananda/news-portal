// frontend/news-mugen/src/app/layout.js
"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/context/AuthContext";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { AuthHeader } from "@/components/ui/AuthHeader";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Albert_Sans } from "next/font/google";
import { SettingsHeader } from "@/components/settings/SettingsHeader";

const albertSans = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert-sans",
});

import "./globals.css";

export default function RootLayout({ children }) {
  const pathname = usePathname();

  // ============ ADMIN PAGE ============
  const isAdminPage = pathname?.startsWith("/admin");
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

  // ============ EDITOR PAGE ============
  const isEditorPage = pathname?.startsWith("/editor");
  if (isEditorPage) {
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

  // ============ USER PAGE ============
  const isUserPage = pathname?.startsWith("/user");
  if (isUserPage) {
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

  // ============ SETTINGS PAGE ============
  // ✅ TAMBAHKAN INI - Settings page pakai layout tanpa PublicHeader
  const isSettingsPage = pathname?.startsWith("/settings");
  if (isSettingsPage) {
    return (
      <html lang="id" className={albertSans.variable}>
        <body className="min-h-screen bg-background text-foreground">
          <ThemeProvider>
            <AuthProvider>
              {/* Settings Header (bisa dibuat terpisah) */}
              <SettingsHeader />
              <main>{children}</main>
            </AuthProvider>
          </ThemeProvider>
        </body>
      </html>
    );
  }

  // ============ AUTH PAGES (LOGIN/REGISTER) ============
  const isAuthPage = pathname === "/login" || pathname === "/register";
  if (isAuthPage) {
    return (
      <html lang="id" className={albertSans.variable}>
        <body className="min-h-screen bg-background text-foreground">
          <ThemeProvider>
            <AuthProvider>
              {/* <AuthHeader />/ */}
              <main>{children}</main>
            </AuthProvider>
          </ThemeProvider>
        </body>
      </html>
    );
  }

  // ============ PUBLIC PAGES ============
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