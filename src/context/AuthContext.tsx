import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "intelpro_logistic_demo_auth";
const LEGACY_STORAGE_KEY = "freightguard_demo_auth";

type AuthContextValue = {
  isAuthenticated: boolean;
  username: string | null;
  login: (user: string, password: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USER = "fleet";
const DEMO_PASSWORD = "manager";

function readStored(): boolean {
  try {
    if (sessionStorage.getItem(STORAGE_KEY) === "1") return true;
    if (sessionStorage.getItem(LEGACY_STORAGE_KEY) === "1") {
      sessionStorage.setItem(STORAGE_KEY, "1");
      sessionStorage.removeItem(LEGACY_STORAGE_KEY);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setAuthenticated] = useState(readStored);
  const [username, setUsername] = useState<string | null>(() =>
    readStored() ? DEMO_USER : null,
  );

  const login = useCallback((user: string, password: string) => {
    const u = user.trim().toLowerCase();
    if (u === DEMO_USER && password === DEMO_PASSWORD) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      setAuthenticated(true);
      setUsername(DEMO_USER);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setAuthenticated(false);
    setUsername(null);
  }, []);

  const value = useMemo(
    (): AuthContextValue => ({
      isAuthenticated,
      username,
      login,
      logout,
    }),
    [isAuthenticated, username, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
