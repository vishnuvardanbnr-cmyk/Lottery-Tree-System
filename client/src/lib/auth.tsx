import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  userId: string | null;
  isLoading: boolean;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  userId: null,
  isLoading: true,
  logout: () => {},
  refreshUser: async () => {},
});

const USER_ID_KEY = "lc_user_id";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const storedId = localStorage.getItem(USER_ID_KEY);

  const setUser = (u: User | null) => {
    setUserState(u);
    if (u) {
      localStorage.setItem(USER_ID_KEY, u.id);
    } else {
      localStorage.removeItem(USER_ID_KEY);
    }
  };

  const refreshUser = async () => {
    const id = localStorage.getItem(USER_ID_KEY);
    if (!id) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/users/me", {
        headers: { "x-user-id": id },
      });
      if (res.ok) {
        const u = await res.json();
        setUserState(u);
      } else {
        localStorage.removeItem(USER_ID_KEY);
        setUserState(null);
      }
    } catch {
      setUserState(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        userId: user?.id || storedId,
        isLoading,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function getAuthHeaders(): Record<string, string> {
  const id = localStorage.getItem(USER_ID_KEY);
  return id ? { "x-user-id": id } : {};
}
