"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { config } from "@/lib/config";

const AuthContext = createContext(null);

// Module-level promise ensures StrictMode double-mounts only fire one refresh
// request, avoiding backend refresh-token reuse detection.
let initialRefreshPromise = null;

function refreshAccessTokenOnce() {
  if (!initialRefreshPromise) {
    initialRefreshPromise = fetch(`${config.apiBaseUrl}/users/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = await res.json().catch(() => ({}));
        const token = data.data?.["access-token"];
        return typeof token === "string" && token ? token : null;
      })
      .catch(() => null);
  }
  return initialRefreshPromise;
}

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    refreshAccessTokenOnce().then((token) => {
      if (!cancelled) {
        if (token) {
          setAccessToken((prev) => prev || token);
        }
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ accessToken, setAccessToken, userEmail, setUserEmail, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
