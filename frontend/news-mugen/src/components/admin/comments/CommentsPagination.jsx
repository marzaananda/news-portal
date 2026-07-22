// src/components/admin/comments/CommentsPagination.jsx
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CommentsPagination({ pagination, onPageChange }) {
  const { page, limit, total, totalPages } = pagination;
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t">
      <p className="text-sm text-muted-foreground">
        Showing {(page - 1) * limit + 1} to{" "}
        {Math.min(page * limit, total)} of {total} comments
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline" size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline" size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}