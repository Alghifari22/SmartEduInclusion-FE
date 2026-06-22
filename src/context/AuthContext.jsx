/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { authAPI } from "../services/api";
import { clearSession, getStoredToken, saveSession, saveToken } from "../utils/authStorage";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = getStoredToken();
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await authAPI.me();
        const profile = response.data?.data ?? {};
        const userData = { ...profile, role: profile.role ?? profile.peran };
        saveSession(savedToken, userData);
        setToken(savedToken);
        setUser(userData);
      } catch {
        clearSession();
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      const responseData = response.data ?? {};
      const payload = responseData.data ?? responseData;
      const accessToken =
        responseData.access_token ??
        responseData.token ??
        payload.access_token ??
        payload.token;
      const loginUser = responseData.user ?? payload.user ?? payload;

      if (!accessToken) {
        return {
          success: false,
          message: "Respons login tidak menyertakan token akses",
        };
      }

      saveToken(accessToken);
      const profileResponse = await authAPI.me();
      const profile = profileResponse.data?.data ?? {};
      const userData = {
        ...loginUser,
        ...profile,
        role: profile.role ?? profile.peran ?? loginUser.role,
      };

      saveSession(accessToken, userData);

      setToken(accessToken);
      setUser(userData);

      return { success: true, user: userData };
    } catch (error) {
      clearSession();
      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.email?.[0] ||
        (error.request
          ? "Tidak dapat terhubung ke server. Silakan coba lagi."
          : "Login gagal");
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      clearSession();
      setToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
};
