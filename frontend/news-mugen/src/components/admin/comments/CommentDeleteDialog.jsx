// src/components/admin/comments/CommentDeleteDialog.jsx
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

function truncate(text, max = 60) {
  if (!text || text.length <= max) return text;
  return text.substring(0, max) + "...";
}

export default function CommentDeleteDialog({ open, comment, onConfirm, onClose }) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Comment</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this comment? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="bg-muted/30 rounded-lg p-3">
            <p className="text-sm text-muted-foreground">Comment:</p>
            <p className="text-sm mt-1">{truncate(comment.content)}</p>
            {comment.replyCount > 0 && (
              <p className="text-xs text-yellow-600 mt-2">
                ⚠️ This comment has {comment.replyCount} replies that will also be deleted.
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}