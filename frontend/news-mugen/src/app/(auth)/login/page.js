// src/app/(auth)/login/page.js
"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import useRoleRedirect from "@/hooks/useRoleRedirect";
import { login as loginService } from "@/service/auth.service";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, login, loading: authLoading } = useAuth();

  useRoleRedirect(user, authLoading);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await loginService({
        emailOrUsername,
        password,
      });

      login(result.user, result.accessToken);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <LoginForm
        emailOrUsername={emailOrUsername}
        setEmailOrUsername={setEmailOrUsername}
        password={password}
        setPassword={setPassword}
        error={error}
        loading={loading}
        onSubmit={handleSubmit}
      />
    </div>
  );
}