// frontend/news-mugen/src/app/admin/users/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserTable } from "@/components/admin/users/UserTable";
import { Button } from "@/components/ui/button";
import { Users, RefreshCw } from "lucide-react";

export default function AdminUsersPage() {
  const router = useRouter();
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    fetchUsers();
  }, [token]);

  const fetchUsers = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      const res = await fetch(`${API_URL}/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
        return;
      }

      if (res.status === 403) {
        setError("Anda tidak memiliki akses ke halaman ini");
        return;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setUsers(data.data || []);
      setError("");
    } catch (error) {
      console.error("Fetch error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchUsers(false);
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (res.ok) {
        await fetchUsers(false);
        return true;
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Gagal update role");
      }
    } catch (error) {
      console.error("Failed to update role:", error);
      throw error;
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/toggle-active`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        await fetchUsers(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to toggle status:", error);
      throw error;
    }
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="mt-3"
          >
            Coba Lagi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6" />
            Kelola Pengguna
          </h1>
          <p className="text-sm text-gray-500">
            Kelola semua pengguna yang terdaftar di portal berita
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Memuat..." : "Refresh"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-background p-4 rounded-lg border">
          <p className="text-sm text-gray-500">Total Pengguna</p>
          <p className="text-2xl font-bold">{users.length}</p>
        </div>
        <div className="bg-background p-4 rounded-lg border">
          <p className="text-sm text-gray-500">Aktif</p>
          <p className="text-2xl font-bold text-green-600">
            {users.filter((u) => u.isActive).length}
          </p>
        </div>
        <div className="bg-background p-4 rounded-lg border">
          <p className="text-sm text-gray-500">Nonaktif</p>
          <p className="text-2xl font-bold text-red-600">
            {users.filter((u) => !u.isActive).length}
          </p>
        </div>
        <div className="bg-background p-4 rounded-lg border">
          <p className="text-sm text-gray-500">Admin</p>
          <p className="text-2xl font-bold text-blue-600">
            {users.filter((u) => u.role === "ADMIN").length}
          </p>
        </div>
      </div>

      {/* Table */}
      <UserTable
        users={users}
        loading={loading}
        onRoleChange={handleRoleChange}
        onToggleActive={handleToggleActive}
      />
    </div>
  );
}