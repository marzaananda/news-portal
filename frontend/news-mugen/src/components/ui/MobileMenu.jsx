"use client";

import Link from "next/link";

export default function MobileMenu({
  open,
  navItems,
  pathname,
  onClose,
}) {
  return (
    <div className={`overflow-hidden transition-all duration-300 md:hidden ${open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
      <div className="mt-3 rounded-2xl bg-white shadow-lg border border-neutral-200 overflow-hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={`block px-5 py-4 text-sm ${pathname === item.href ? "bg-neutral-100 font-semibold" : "hover:bg-neutral-50"}`}
          >
            {item.name}
          </Link>
        ))}
      </div>
    </div>
  );
}