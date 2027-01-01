import { AuthHeader } from "@/components/ui/AuthHeader";

export default function AuthLayout({ children }) {
  return (
    <>
      <AuthHeader />
      <main>{children}</main>
    </>
  );
}