"use client";

import { useRouter } from "next/navigation";
import {
  User,
  AtSign,
  BadgeCheck,
  KeyRound,
  HelpCircle,
  Gem,
  ChevronRight,
} from "lucide-react";

export default function ProfileMenuList({ user }) {
  const router = useRouter();

  const items = [
    {
      icon: User,
      label: "Nama",
      value: user?.name ?? "Nama",
      href: "/settings/profile/name",
    },
    {
      icon: AtSign,
      label: "Username",
      value: user?.username ?? "Username",
      href: "/settings/profile/username",
    },
    {
      icon: BadgeCheck,
      label: "Role",
      value: user?.role ?? "Role",
      href: null, // read-only
    },
    {
      icon: KeyRound,
      label: "Account",
      value: user?.email ?? "Email",
      href: "/settings/profile/account",
    },
    {
      icon: HelpCircle,
      label: "Bantuan dan masukan",
      value: "Perlu bantuan atau, bantu kami untuk berkembang?",
      href: "/settings/help",
    },
    {
      icon: Gem,
      label: "Berlangganan",
      value: "Berlangganan",
      href: "/settings/subscription",
    },
  ];

  return (
    <ul className="divide-y divide-border">
      {items.map(({ icon: Icon, label, value, href }) => (
        <li key={label}>
          <button
            onClick={() => href && router.push(href)}
            disabled={!href}
            className="w-full flex items-center gap-4 px-6 py-4 hover:bg-muted/40 transition-colors disabled:cursor-default"
          >
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-muted flex items-center justify-center">
              <Icon className="w-4 h-4 text-muted-foreground" />
            </div>

            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-medium text-foreground leading-tight">
                {label}
              </p>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {value}
              </p>
            </div>

            {href && (
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}