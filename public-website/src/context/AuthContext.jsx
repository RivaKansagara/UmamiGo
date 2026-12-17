import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest } from "../services/apiClient";

const STORAGE_KEY = "umamigo_auth_token";
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => sessionStorage.getItem(STORAGE_KEY) || "");
  const [user, setUser] = useState(null);
  const [pendingAdminAuth, setPendingAdminAuth] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem(STORAGE_KEY)));

  const persistToken = useCallback((nextToken) => {
    if (nextToken) {
      sessionStorage.setItem(STORAGE_KEY, nextToken);
      setToken(nextToken);
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
      setToken("");
    }
  }, []);

  const logout = useCallback(() => {
    persistToken("");
    setUser(null);
    setPendingAdminAuth(null);
  }, [persistToken]);

  useEffect(() => {
    let active = true;

    if (!token) {
      return undefined;
    }

    apiRequest("/auth/me", { token })
      .then((res) => {
        if (!active) return;
        setUser(res.user);
      })
      .catch(() => {
        if (!active) return;
        persistToken("");
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, persistToken]);

  const registerCustomer = useCallback(
    async ({ name, email, password }) => {
      const res = await apiRequest("/auth/register", {
        method: "POST",
        body: { name, email, password },
      });
      setPendingAdminAuth(null);
      persistToken(res.token);
      setUser(res.user);
      return res;
    },
    [persistToken]
  );

  const loginCustomer = useCallback(
    async ({ email, password }) => {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      if (res.requiresTwoFactor || res.user?.role === "admin") {
        throw new Error(
          "Admin accounts must sign in through the dedicated Admin Portal."
        );
      }

      setPendingAdminAuth(null);
      persistToken(res.token);
      setUser(res.user);
      return res;
    },
    [persistToken]
  );

  const loginAdminStepOne = useCallback(
    async ({ email, password }) => {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      if (res.user?.role !== "admin" || !res.requiresTwoFactor || !res.tempToken) {
        throw new Error("Only authorized Admin accounts can sign in here.");
      }

      // Clear any previous customer session before starting admin 2FA
      persistToken("");
      setUser(null);
      setPendingAdminAuth({
        tempToken: res.tempToken,
        twoFactorSetupRequired: Boolean(res.twoFactorSetupRequired),
        user: res.user,
      });

      return res;
    },
    [persistToken]
  );

  const setupAdmin2FA = useCallback(async () => {
    if (!pendingAdminAuth?.tempToken) {
      throw new Error("Admin session expired. Please sign in again.");
    }
    return apiRequest("/auth/2fa/setup", {
      method: "POST",
      token: pendingAdminAuth.tempToken,
    });
  }, [pendingAdminAuth]);

  const verifyAdmin2FA = useCallback(
    async (code) => {
      if (!pendingAdminAuth?.tempToken) {
        throw new Error("Admin session expired. Please sign in again.");
      }
      const res = await apiRequest("/auth/2fa/verify", {
        method: "POST",
        token: pendingAdminAuth.tempToken,
        body: { code },
      });
      setPendingAdminAuth(null);
      persistToken(res.token);
      setUser(res.user);
      return res;
    },
    [pendingAdminAuth, persistToken]
  );

  const value = {
    token,
    user,
    loading,
    pendingAdminAuth,
    isAuthenticated: Boolean(token && user),
    isCustomer: Boolean(token && user && user.role === "customer"),
    isVerifiedAdmin: Boolean(
      token && user && user.role === "admin" && user.twoFactorVerified === true
    ),
    registerCustomer,
    loginCustomer,
    loginAdminStepOne,
    setupAdmin2FA,
    verifyAdmin2FA,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
