// frontend/news-mugen/src/context/AuthContext.jsx
"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "@/service/auth.service";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await authService.getSession({
        skipRefresh: true,
        skipAuthRedirect: true,
      });

      if (res?.data?.authenticated) {
        setUser(res.data.user);
        return;
      }

      if (res?.data?.needsRefresh) {
        await authService.refreshToken();
        const refreshed = await authService.getSession({
          skipRefresh: true,
          skipAuthRedirect: true,
        });
        setUser(refreshed?.data?.authenticated ? refreshed.data.user : null);
        return;
      }

      setUser(null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Hapus sisa token lama dari era localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    checkSession();
  }, [checkSession]);

  const login = (userData) => {
    if (!userData) {
      console.error("Invalid login payload:", userData);
      return;
    }
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Failed to logout on server:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.replace("/login");
    }
  };

  const updateUser = (updatedData) => {
    setUser((prev) => (prev ? { ...prev, ...updatedData } : updatedData));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        logout,
        updateUser,
        refreshSession: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};