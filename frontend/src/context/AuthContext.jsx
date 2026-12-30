// src/context/AuthContext.jsx
import { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem("admin");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  const BASE_URL =
    import.meta.env.MODE === "development"
      ? "http://localhost:5000"
      : import.meta.env.VITE_API_BASE_URL;

  const login = async ({ email, password }) => {
    try {
      const res = await fetch(`${BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return {
          success: false,
          message: errData.message || "Login failed",
        };
      }
      const { token } = await res.json();

      const decoded = jwtDecode(token);
      setAdmin(decoded); // Now admin.role will exist
      setToken(token);

      localStorage.setItem("admin", JSON.stringify(decoded));
      localStorage.setItem("token", token);

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.message || "Login failed",
      };
    }
  };

  const logout = () => {
    setAdmin(null);
    setToken("");
    localStorage.removeItem("admin");
    localStorage.removeItem("token");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{ admin, token, login, logout, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};
