// src/components/admin/comments/CommentsStats.jsx
import { MessageSquare, CheckCircle, Flag, XCircle } from "lucide-react";

const stats = [
  {
    label: "Total Comments",
    icon: MessageSquare,
    iconClass: "text-muted-foreground",
    value: (comments, total) => total,
  },
  {
    label: "Published",
    icon: CheckCircle,
    iconClass: "text-green-500",
    value: (comments) => comments.filter(c => c.status === "PUBLISHED").length,
  },
  {
    label: "Flagged",
    icon: Flag,
    iconClass: "text-yellow-500",
    value: (comments) => comments.filter(c => c.status === "FLAGGED").length,
  },
  {
    label: "Hidden",
    icon: XCircle,
    iconClass: "text-gray-500",
    value: (comments) => comments.filter(c => c.status === "HIDDEN").length,
  },
];

export default function CommentsStats({ comments, total }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ label, icon: Icon, iconClass, value }) => (
        <div key={label} className="bg-card border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{label}</p>
            <Icon className={`h-4 w-4 ${iconClass}`} />
          </div>
          <p className="text-2xl font-bold mt-2">{value(comments, total)}</p>
        </div>
      ))}
    </div>
  );
}