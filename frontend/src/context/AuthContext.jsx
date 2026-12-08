import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Read saved login from localStorage so a page refresh doesn't log you out
  const saved = JSON.parse(localStorage.getItem("auth") || "null");

  const [user, setUser] = useState(saved?.user || null);
  const [token, setToken] = useState(saved?.token || null);
  const [role, setRole] = useState(saved?.role || null);

  const login = (userData, tokenValue, roleValue) => {
    setUser(userData);
    setToken(tokenValue);
    setRole(roleValue);
    localStorage.setItem(
      "auth",
      JSON.stringify({ user: userData, token: tokenValue, role: roleValue })
    );
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem("auth");
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook so components can write: const { token } = useAuth();
export const useAuth = () => useContext(AuthContext);