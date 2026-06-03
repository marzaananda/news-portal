// frontend/news-mugen/src/context/AuthContext.jsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user dari localStorage saat pertama kali
    const loadUser = () => {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");
      
      console.log("AuthContext load:", { hasToken: !!token, hasUser: !!savedUser });
      
      if (token && savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          console.log("User loaded:", parsedUser);
          setUser(parsedUser);
        } catch (e) {
          console.error("Failed to parse user:", e);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      } else {
        console.log("No auth data found");
        setUser(null);
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = (userData, token) => {
    console.log("AuthContext login:", { userData, tokenLength: token?.length });
    setUser(userData);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    
    // Verifikasi
    console.log("Storage after login:", {
      token: localStorage.getItem("token"),
      user: localStorage.getItem("user"),
    });
  };

  const logout = async () => {
    const token = localStorage.getItem("token");
    console.log("AuthContext logout");
    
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
    
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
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