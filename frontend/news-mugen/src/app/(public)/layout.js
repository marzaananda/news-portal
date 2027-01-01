// frontend/news-mugen/src/app/(public)/layout.js
import { PublicHeader } from "@/components/layout/PublicHeader";

export default function PublicLayout({ children }) {
  return (
    <>
      <PublicHeader />
      {children}
    </>
  );
}