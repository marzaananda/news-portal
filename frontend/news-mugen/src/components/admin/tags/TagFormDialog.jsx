"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

function toSlug(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function TagFormDialog({ open, tag = null, onClose, onSave, saving = false }) {
  const isEdit = Boolean(tag);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);

  useEffect(() => {
    if (open) {
      setName(tag?.name ?? "");
      setSlug(tag?.slug ?? "");
      setSlugManual(Boolean(tag?.slug));
    }
  }, [open, tag]);

  const handleNameChange = (e) => {
    setName(e.target.value);
    if (!slugManual) {
      setSlug(toSlug(e.target.value));
    }
  };

  const handleSlugChange = (e) => {
    setSlug(e.target.value);
    setSlugManual(true);
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave?.({ ...tag, name: name.trim(), slug: slug || toSlug(name) });
    onClose?.();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Tag" : "New Tag"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="tag-name">Name</Label>
            <Input
              id="tag-name"
              placeholder="e.g. Technology"
              value={name}
              onChange={handleNameChange}
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tag-slug">
              Slug{" "}
              <span className="text-muted-foreground font-normal text-xs">
                (auto-generated)
              </span>
            </Label>
            <Input
              id="tag-slug"
              placeholder="e.g. technology"
              value={slug}
              onChange={handleSlugChange}
              className="font-mono text-sm"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="cursor-pointer">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name.trim() || saving}
            className="cursor-pointer"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Tag"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}