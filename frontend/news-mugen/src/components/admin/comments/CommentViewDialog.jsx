// src/components/admin/comments/CommentViewDialog.jsx
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

const statusMap    = { PUBLISHED: "Published", HIDDEN: "Hidden", FLAGGED: "Flagged" };
const statusColors = { PUBLISHED: "default", HIDDEN: "secondary", FLAGGED: "destructive" };

function formatDate(date) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function CommentViewDialog({ open, comment, onClose }) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Comment Details</DialogTitle>
          <DialogDescription>Full content and details of the comment</DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">
                  {comment.author?.name || comment.author?.username}
                </p>
                <p className="text-sm text-muted-foreground">
                  @{comment.author?.username}
                </p>
              </div>
              <Badge variant={statusColors[comment.status]} className="ml-auto">
                {statusMap[comment.status] || comment.status}
              </Badge>
            </div>

            <div className="bg-muted/30 rounded-lg p-4">
              <p className="whitespace-pre-wrap">{comment.content}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Article</p>
                <p className="font-medium">{comment.article?.title || "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Created At</p>
                <p className="font-medium">{formatDate(comment.createdAt)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Replies</p>
                <p className="font-medium">{comment.replyCount || 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Likes</p>
                <p className="font-medium">{comment.likeCount || 0}</p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}