"use client";

import { Search } from "lucide-react";

export default function SearchButton() {
  return (
    <button className="p-2 rounded-full hover:bg-neutral-100 transition">
      <Search size={22} strokeWidth={1.8} />
    </button>
  );
}