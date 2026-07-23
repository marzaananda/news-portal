// src/components/admin/comments/CommentsTable.jsx
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MoreVertical, Eye, Edit, Trash2,
  User, FileText, Calendar, MessageSquare,
} from "lucide-react";

const statusMap = {
  PUBLISHED: { label: "Published" },
  HIDDEN:    { label: "Hidden"    },
  FLAGGED:   { label: "Flagged"  },
};

const statusColors = {
  PUBLISHED: "default",
  HIDDEN:    "secondary",
  FLAGGED:   "destructive",
};

function formatDate(date) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function truncate(text, max = 80) {
  if (!text || text.length <= max) return text;
  return text.substring(0, max) + "...";
}

export default function CommentsTable({ comments, loading, onView, onChangeStatus, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[900px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[25%] text-center">Comment</TableHead>
              <TableHead className="w-[15%] text-center">Author</TableHead>
              <TableHead className="w-[20%] text-center">Article</TableHead>
              <TableHead className="w-[15%] text-center">Status</TableHead>
              <TableHead className="w-[15%] text-center">Date</TableHead>
              <TableHead className="w-[10%] text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                </TableRow>
              ))
            ) : comments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <MessageSquare className="h-12 w-12 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No comments found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              comments.map((comment) => (
                <TableRow key={comment.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-sm line-clamp-2 text-center">{truncate(comment.content)}</p>
                      {comment.replyCount > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {comment.replyCount} replies
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-center">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4 " />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {comment.author?.name || comment.author?.username || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          @{comment.author?.username}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-center">
                      <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <p className="text-sm truncate max-w-[150px]">
                        {comment.article?.title || "Unknown Article"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={statusColors[comment.status] || "secondary"} >
                      {statusMap[comment.status]?.label || comment.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(comment.createdAt)}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onView(comment)}>
                          <Eye className="h-4 w-4 mr-2" /> View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onChangeStatus(comment)}>
                          <Edit className="h-4 w-4 mr-2" /> Change Status
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => onDelete(comment)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}