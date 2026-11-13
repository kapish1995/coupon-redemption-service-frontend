import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { api, setAccessToken, unwrap } from "../api/client.js";
import { queryClient } from "../queryClient.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const acceptAuth = useCallback((data) => {
    queryClient.clear();
    setAccessToken(data?.accessToken);
    if (data?.user) setUser(data.user);
    return data?.user;
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const data = unwrap(response);
    acceptAuth(data);
    return data.user;
  }, [acceptAuth]);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout", {});
    } finally {
      queryClient.clear();
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const refresh = useCallback(async () => {
    const response = await axios.post(
      `${api.defaults.baseURL}/auth/refresh`,
      {},
      { withCredentials: true }
    );
    const data = unwrap(response);
    acceptAuth(data);
    return data.user;
  }, [acceptAuth]);

  useEffect(() => {
    let alive = true;
    refresh().catch(() => {
      if (alive) { queryClient.clear(); setAccessToken(null); setUser(null); }
    }).finally(() => { if (alive) setLoading(false); });
    const onExpired = () => { queryClient.clear(); setAccessToken(null); setUser(null); };
    window.addEventListener("crs:session-expired", onExpired);
    return () => {
      alive = false;
      window.removeEventListener("crs:session-expired", onExpired);
    };
  }, [refresh]);

  const value = useMemo(() => ({ user, loading, login, logout, refresh }), [user, loading, login, logout, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
