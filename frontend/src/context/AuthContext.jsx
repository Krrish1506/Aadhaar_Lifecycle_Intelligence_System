// AuthContext.jsx
// --------------------------------------------------
// Global authentication & role context
// Keeps login state, role, and user_id
// Easily replaceable with real auth later

import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("auth_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = ({ user_id, role }) => {
    const payload = { user_id, role };
    setUser(payload);
    localStorage.setItem("auth_user", JSON.stringify(payload));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("auth_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
