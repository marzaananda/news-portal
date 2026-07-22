// src/components/admin/comments/CommentStatusDialog.jsx
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

function truncate(text, max = 60) {
  if (!text || text.length <= max) return text;
  return text.substring(0, max) + "...";
}

export default function CommentStatusDialog({
  open, comment, newStatus,
  onStatusChange, onConfirm, onClose,
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change Comment Status</DialogTitle>
          <DialogDescription>Update the status of this comment</DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="space-y-4">
            <div className="bg-muted/30 rounded-lg p-3">
              <p className="text-sm text-muted-foreground">Comment preview:</p>
              <p className="text-sm mt-1">{truncate(comment.content)}</p>
            </div>

            <Select value={newStatus} onValueChange={onStatusChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="FLAGGED">Flagged</SelectItem>
                <SelectItem value="HIDDEN">Hidden</SelectItem>
              </SelectContent>
            </Select>

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button
                onClick={onConfirm}
                disabled={newStatus === comment.status}
              >
                Update Status
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}