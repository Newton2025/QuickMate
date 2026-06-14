import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type AuthUser,
  type UserRole,
  clearSession,
  decodeJwtPayload,
  getCustomerProfile,
  getPartnerProfile,
  getStoredRole,
  getStoredToken,
  storeSession,
} from "@/lib/api";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser, role: UserRole) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [role, setRole] = useState<UserRole | null>(getStoredRole());
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const currentToken = getStoredToken();
    const currentRole = getStoredRole();
    if (!currentToken || !currentRole) {
      setUser(null);
      setToken(null);
      setRole(null);
      return;
    }

    const profile =
      currentRole === "customer"
        ? await getCustomerProfile()
        : await getPartnerProfile();

    setUser({ ...profile, role: currentRole });
    setToken(currentToken);
    setRole(currentRole);
  }, []);

  useEffect(() => {
    async function restore() {
      const storedToken = getStoredToken();
      const storedRole = getStoredRole();

      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      const payload = decodeJwtPayload(storedToken);
      const resolvedRole = storedRole || payload?.role || null;

      if (!resolvedRole) {
        clearSession();
        setIsLoading(false);
        return;
      }

      try {
        storeSession(storedToken, resolvedRole);
        const profile =
          resolvedRole === "customer"
            ? await getCustomerProfile()
            : await getPartnerProfile();
        setUser({ ...profile, role: resolvedRole });
        setToken(storedToken);
        setRole(resolvedRole);
      } catch {
        clearSession();
        setUser(null);
        setToken(null);
        setRole(null);
      } finally {
        setIsLoading(false);
      }
    }

    restore();
  }, []);

  const login = useCallback((newToken: string, newUser: AuthUser, newRole: UserRole) => {
    storeSession(newToken, newRole);
    setToken(newToken);
    setUser({ ...newUser, role: newRole });
    setRole(newRole);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
    setRole(null);
  }, []);

  const updateUser = useCallback((updated: AuthUser) => {
    setUser(updated);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      role,
      isLoading,
      isAuthenticated: Boolean(token && role),
      login,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, token, role, isLoading, login, logout, refreshUser, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
