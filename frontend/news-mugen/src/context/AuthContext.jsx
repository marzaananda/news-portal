// frontend/news-mugen/src/context/AuthContext.jsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAuth = () => {
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      console.log("AuthContext load:", {
        hasToken: !!storedToken,
        hasUser: !!storedUser
      });

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);
          console.log("Auth loaded - User role:", parsedUser.role);
        } catch (e) {
          console.error("Failed to parse user:", e);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      } else {
        console.log("No auth data found");
      }
      setLoading(false);
    };

    loadAuth();
  }, []);

  const login = (
    userData,
    authToken
  ) => {
    console.log(
      "Saving token:",
      authToken
    );

    setUser(userData);
    setToken(authToken);

    localStorage.setItem(
      "token",
      authToken
    );

    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    console.log(
      "After save:",
      localStorage.getItem("token")
    );
  };

  const logout = async () => {
    const currentToken =
      token || localStorage.getItem("token");

    if (currentToken) {
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/online-status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${currentToken}`,
            },
            body: JSON.stringify({
              isOnline: false,
            }),
          }
        );
      } catch (error) {
        console.error(error);
      }
    }

    setUser(null);
    setToken(null);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("/login");
  };
  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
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