// src/app/admin/comments/page.js
import CommentsView from "@/components/admin/comments/CommentsView";

export const metadata = {
  title: "Comments Management",
};

export default function CommentsPage() {
  return <CommentsView />;
}