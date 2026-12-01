"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CITY_OPTIONS } from "@/lib/validators";
import type { PublicUser } from "@/lib/types";

interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface AuthContextValue {
  user: PublicUser | null;
  city: string;
  setCity: (nextCity: string) => void;
  supportedCities: readonly string[];
  loading: boolean;
  refreshUser: () => Promise<void>;
  setUser: (u: PublicUser | null) => void;
  logout: () => Promise<void>;
  notify: (text: string, tone?: "success" | "error" | "info") => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  initialUser,
  initialCity = "ALL",
  children,
}: {
  initialUser: PublicUser | null;
  initialCity?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [city, setCityState] = useState<string>(initialCity);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: "success" | "error" | "info" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const setCity = useCallback(
    (nextCity: string) => {
      setCityState(nextCity);
      document.cookie = `turffing_city=${encodeURIComponent(nextCity)}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
      notify(nextCity === "ALL" ? "Showing all cities" : `Switched city to ${nextCity}`, "info");
      router.refresh();
    },
    [notify, router]
  );

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: PublicUser | null };
        setUser(data.user);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    notify("Signed out cleanly", "info");
  }, [notify]);

  return (
    <AuthContext.Provider
      value={{
        user,
        city,
        setCity,
        supportedCities: CITY_OPTIONS,
        loading,
        refreshUser,
        setUser,
        logout,
        notify,
      }}
    >
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-all ${
              t.tone === "error"
                ? "border-rose-200 bg-rose-50/95 text-rose-900"
                : t.tone === "info"
                ? "border-slate-200 bg-slate-900/95 text-white"
                : "border-emerald-200 bg-emerald-950/95 text-emerald-50"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
