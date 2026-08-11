// frontend/news-mugen/src/components/admin/users/UsersPagination.jsx
"use client";

import { Button } from "@/components/ui/button";

export default function UsersPagination({ pagination, onPageChange }) {
  if (pagination.pages <= 1) return null;

  return (
    <div className="flex items-center justify-between p-4 border-t">
      <p className="text-sm text-muted-foreground">
        Page {pagination.page} of {pagination.pages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={pagination.page <= 1}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={pagination.page >= pagination.pages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}