
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  getCurrentUser,
  clearAuthToken,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore an existing login session after refresh.
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const token =
          localStorage.getItem("roadguard_token") ||
          sessionStorage.getItem("roadguard_token");

        if (!token) {
          return;
        }

        const profile = await getCurrentUser();

        if (active) {
          setUser(profile);
        }
      } catch (error) {
        clearAuthToken();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Login and load the logged-in user's profile.
  const login = useCallback(async (email, password, remember) => {
    await loginUser(
      {
        email,
        password,
      },
      remember
    );

    try {
      const profile = await getCurrentUser();
      setUser(profile);
      return profile;
    } catch (error) {
      clearAuthToken();
      setUser(null);
      throw error;
    }
  }, []);

  // Clear the current login session.
  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
