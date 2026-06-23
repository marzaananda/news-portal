"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }) {
  const pathname = usePathname();

  const active = pathname === href;

  return (
    <Link
      href={href}
      className={`relative text-[16px] font-medium transition-all duration-200 px-2 py-1 ${active ? "text-black" : "text-neutral-700 hover:text-black"}`}
    >
      {children}

      {active && (
        <span className="absolute left-0 -bottom-1 w-full h-[2px] bg-black rounded-full" />
      )}
    </Link>
  );
}