// frontend/news-mugen/src/app/page.js atau component logout
"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    
    // Panggil API logout untuk update status online
    if (token) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/online-status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isOnline: false }),
        });
      } catch (error) {
        console.error("Logout API error:", error);
      }
    }
    
    // Hapus token dan user dari localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    // Redirect ke login
    router.push("/login");
  };
// frontend/news-mugen/src/app/login/page.js (setelah login sukses)
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const result = await login({ 
      emailOrUsername: emailOrUsername.trim(), 
      password 
    });
    
    // Simpan token dan user
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    
    // Backend sudah otomatis set isOnline = true saat login
    // (dari auth.service.ts)
    
    // Redirect
    if (result.user.role === "ADMIN") {
      router.push("/admin/dashboard");
    } else {
      router.push("/");
    }
  } catch (err) {
    setError(err.message || "Login failed");
  } finally {
    setLoading(false);
  }
};
  return (
    <button
      onClick={handleLogout}
      style={{
        padding: "8px 16px",
        backgroundColor: "#dc2626",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
      }}
    >
      Logout
    </button>
  );
}