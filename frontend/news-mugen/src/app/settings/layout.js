// src/app/settings/layout.js
import { SettingsHeader } from "@/components/settings/SettingsHeader";

export default function SettingsLayout({ children }) {
  return (
    <>
      <SettingsHeader />
      <main className="container mx-auto px-4 py-6">{children}</main>
    </>
  );
}