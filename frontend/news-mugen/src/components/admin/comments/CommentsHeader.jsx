// src/components/admin/comments/CommentsHeader.jsx
import { Badge } from "@/components/ui/badge";

export default function CommentsHeader({ total }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Comments</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage all comments on your articles
        </p>
      </div>
      <Badge variant="outline" className="text-sm w-fit">
        {total} Total
      </Badge>
    </div>
  );
}