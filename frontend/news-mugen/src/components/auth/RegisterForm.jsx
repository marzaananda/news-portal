"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Eye, EyeOff, AtSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

// ── Logo — auto switch antara logoSrc (light) dan logoDarkSrc (dark) ────────
function MugenLogo({ src, darkSrc, size = 32 }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const activeSrc = mounted && resolvedTheme === "dark" && darkSrc ? darkSrc : src;

  if (activeSrc) {
    return (
      <Image
        src={activeSrc}
        alt="Mugen Logo"
        width={size}
        height={size}
        className="object-contain"
        priority
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-[#5b5bd6]/10 flex items-center justify-center"
    >
      <span className="text-[#5b5bd6] font-bold text-sm select-none">M</span>
    </div>
  );
}

// ── Google icon ─────────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

// ── RegisterForm ─────────────────────────────────────────────────────────────
// Props:
//   logoSrc      — logo untuk light mode, contoh: "/logo1.png"
//   logoDarkSrc  — logo untuk dark mode,  contoh: "/logo2.png"
export default function RegisterForm({
  formData,
  setFormData,
  error,
  loading,
  onSubmit,
  logoSrc,        // light mode
  logoDarkSrc,    // dark mode
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const inputCls = `
    h-10 text-sm px-3
    bg-transparent
    border border-neutral-300 dark:border-neutral-700
    text-gray-900 dark:text-white
    placeholder:text-neutral-500
    rounded-lg
    focus-visible:ring-1 focus-visible:ring-[#5b5bd6] focus-visible:border-[#5b5bd6]
  `;

  const labelCls = "text-xs font-medium text-gray-600 dark:text-neutral-400";

  return (
    <div className="
      w-full max-w-[420px]
      rounded-2xl
      bg-white dark:bg-[#252525]
      border border-gray-200 dark:border-neutral-700/60
      shadow-[0_8px_40px_rgba(0,0,0,0.10)] dark:shadow-[0_8px_40px_rgba(0,0,0,0.50)]
      px-10 py-10
      flex flex-col items-center gap-5
    ">
      {/* Heading */}
      <div className="text-center space-y-0.5">
        <h1 className="text-[18px] font-semibold text-gray-900 dark:text-white tracking-tight">
          Create Your Account
        </h1>
        <p className="text-xs text-gray-400 dark:text-neutral-500">
          Welcome! Please fill in the details to get started.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {/* Google */}
      <Button
        type="button"
        variant="outline"
        className="
          w-full h-10 gap-2 text-sm font-normal
          border-neutral-300 dark:border-neutral-600
          bg-white dark:bg-neutral-800/50
          text-gray-700 dark:text-gray-200
          hover:bg-gray-50 dark:hover:bg-neutral-700/60
          rounded-lg
        "
      >
        <GoogleIcon />
        Sign In With Google
      </Button>

      {/* Divider */}
      <div className="w-full flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200 dark:bg-neutral-700" />
        <span className="text-xs text-gray-400 dark:text-neutral-500">Or</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-neutral-700" />
      </div>

      {/* Form */}
      <form
        onSubmit={(e) => {
          if (!agreed) { e.preventDefault(); return; }
          onSubmit(e);
        }}
        className="w-full space-y-4"
      >
        {/* Full Name */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-name" className={labelCls}>Full Name</Label>
          <Input
            id="reg-name"
            type="text"
            placeholder="Enter Your Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            className={inputCls}
          />
        </div>

        {/* Username */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-username" className={labelCls}>Username</Label>
          <div className="flex">
            <span className="
              inline-flex items-center justify-center
              h-10 px-3
              border border-r-0 border-neutral-300 dark:border-neutral-700
              rounded-l-lg
              bg-gray-50 dark:bg-neutral-800
              text-gray-400 dark:text-neutral-500
            ">
              <AtSign className="h-3.5 w-3.5" />
            </span>
            <Input
              id="reg-username"
              type="text"
              placeholder="Enter Your Username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              pattern="[a-zA-Z0-9_]+"
              className={`${inputCls} rounded-l-none`}
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-email" className={labelCls}>Email Address</Label>
          <Input
            id="reg-email"
            type="email"
            placeholder="Enter Your Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className={inputCls}
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-password" className={labelCls}>Password</Label>
          <div className="relative">
            <Input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter Your Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
              className={`${inputCls} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="
                absolute right-3 top-1/2 -translate-y-1/2
                text-neutral-400 hover:text-neutral-600
                dark:text-neutral-600 dark:hover:text-neutral-400
              "
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Terms */}
        <div className="flex items-start gap-2.5">
          <Checkbox
            id="reg-terms"
            checked={agreed}
            onCheckedChange={(v) => setAgreed(Boolean(v))}
            className="
              mt-0.5 h-4 w-4
              border-neutral-400 dark:border-neutral-600
              data-[state=checked]:bg-[#5b5bd6]
              data-[state=checked]:border-[#5b5bd6]
            "
          />
          <Label
            htmlFor="reg-terms"
            className="text-[11px] leading-snug text-gray-500 dark:text-neutral-500 cursor-pointer"
          >
            I agree to the{" "}
            <Link href="/terms" className="text-[#5b5bd6] hover:underline">Terms of Service</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-[#5b5bd6] hover:underline">Privacy Policy</Link>
          </Label>
        </div>

        <Button
          type="submit"
          disabled={loading || !agreed}
          className="
            w-full h-10 text-sm font-medium
            bg-[#5b5bd6] hover:bg-[#4f4fc4] active:bg-[#4545b0]
            text-white rounded-lg
            disabled:opacity-60 transition-colors
          "
        >
          {loading ? "Mendaftar..." : "Continue"}
        </Button>
      </form>

      {/* Footer */}
      <p className="text-xs text-gray-500 dark:text-neutral-500 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-[#5b5bd6] hover:underline font-medium">
          Sign in
        </Link>
      </p>

      {/* Logo bawah */}
      <MugenLogo src={logoSrc} darkSrc={logoDarkSrc} size={22} />
    </div>
  );
}