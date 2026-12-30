// frontend/news-mugen/src/context/AuthContext.jsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { profileService } from "@/service/profile.service";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (
      storedToken &&
      storedToken !== "undefined" &&
      storedUser &&
      storedUser !== "undefined"
    ) {
      try {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      } catch (e) {
        console.error("Failed to parse stored user:", e);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }

    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    if (!userData || !authToken) {
      console.error("Invalid login payload:", { userData, hasToken: !!authToken });
      return;
    }

    setUser(userData);
    setToken(authToken);
    localStorage.setItem("token", authToken);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = async () => {
    const currentToken = token || localStorage.getItem("token");

    if (currentToken && currentToken !== "undefined") {
      try {
        await profileService.updateOnlineStatus(false);
      } catch (error) {
        // Tetap lanjutkan logout meskipun update status gagal
        console.error("Failed to update online status:", error);
      }
    }

    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("/login");
  };

  const updateUser = (updatedData) => {
    setUser((prev) => {
      const newUser = { ...prev, ...updatedData };
      localStorage.setItem("user", JSON.stringify(newUser));
      return newUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, updateUser }}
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