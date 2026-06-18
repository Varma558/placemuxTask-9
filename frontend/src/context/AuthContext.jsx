import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authApi.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  // Used for login only — register now redirects to /verify-otp instead
  const authenticate = async (mode, payload) => {
    const data = await authApi.login(payload);
    // Support both cookie and Bearer tokens during migration
    localStorage.setItem("placemux_access_token", data.accessToken || "");
    localStorage.setItem("placemux_refresh_token", data.refreshToken || "");
    setUser(data.user);
    return data.user;
  };

  const verifyOtp = async ({ email, otp }) => {
    const data = await authApi.verifyOtp({ email, otp });
    localStorage.setItem("placemux_access_token", data.accessToken || "");
    localStorage.setItem("placemux_refresh_token", data.refreshToken || "");
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Local logout still completes if the server is unavailable.
    }
    localStorage.removeItem("placemux_access_token");
    localStorage.removeItem("placemux_refresh_token");
    setUser(null);
  };

  const fetchUser = async () => {
    const data = await authApi.me();
    setUser(data);
    return data;
  };

  const value = useMemo(() => ({ user, loading, authenticate, verifyOtp, logout, fetchUser }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
