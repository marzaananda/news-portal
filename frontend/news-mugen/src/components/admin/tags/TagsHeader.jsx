"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TagsHeader({ onAdd }) {
  return (
    <div className="flex items-center justify-between px-1 py-2">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">
        Tags
      </h1>
      <Button
        onClick={onAdd}
        size="sm"
        className="gap-1.5 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        Add Tag
      </Button>
    </div>
  );
}
