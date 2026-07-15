// src/app/(auth)/register/page.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/service/auth.service";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await register(formData);
      router.push("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <RegisterForm
        logoSrc="/logo1.png"
        logoDarkSrc="/logo2.png"
        formData={formData}
        setFormData={setFormData}
        error={error}
        loading={loading}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
