"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";

import UserAvatar from "@/components/ui/UserAvatar";
import SearchButton from "@/components/ui/SearchButton";
import NavLink from "@/components/ui/NavLink";
import MobileMenu from "@/components/ui/MobileMenu";
import ThemeToggle from "@/components/theme/ThemeToggle";

export function PublicHeader() {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [showNav, setShowNav] = useState(true);
  const [lastScroll, setLastScroll] = useState(0);

  const navItems = [
    {
      name: "Home",
      href: "/",
    },
    {
      name: "Article",
      href: "/public/article",
    },
    {
      name: "News",
      href: "/public/news",
    },
    {
      name: "Contact",
      href: "/contact",
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;

      if (current > lastScroll && current > 80) {
        setShowNav(false);
      } else {
        setShowNav(true);
      }

      setLastScroll(current);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScroll]);

  return (
    <>
      <header className={`fixed left-0 right-0 z-50 transition-all duration-300 ${showNav ? "translate-y-0" : "-translate-y-32"}`}>
        <div className="px-4 sm:px-6">
          <div className="max-w-5xl mx-auto mt-4 bg-[#F7F7FA]/90 backdrop-blur-md border border-neutral-200 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] px-5 lg:px-8 h-[72px] flex items-center justify-between">
            {/* Left */}
            <div className="flex items-center gap-5">
              <UserAvatar />

              <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <NavLink key={item.href} href={item.href}>
                  {item.name}
                </NavLink>
              ))}
            </nav>

            {/* Right */}
            <div className="flex items-center">
              <ThemeToggle/>
              <SearchButton />
            </div>
          </div>

          <MobileMenu open={mobileOpen} navItems={navItems} pathname={pathname} onClose={() => setMobileOpen(false)} />
        </div>
      </header>

      {/* Spacer */}
      <div className="h-[100px]" />
    </>
  );
}