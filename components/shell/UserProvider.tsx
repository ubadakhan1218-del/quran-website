"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type ClientUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  plan: string;
  xp: number;
  streak: number;
  theme: string;
  accent: string;
  assistantName: string;
  assistantPersona: string;
  assistantInstructions: string;
  memoryEnabled: boolean;
};

export type ClientUsage = {
  used: number;
  limit: number;
  remaining: number;
  pct: number;
  planName: string;
};

type Ctx = {
  user: ClientUser;
  usage: ClientUsage;
  aiReady: boolean;
  setUser: (patch: Partial<ClientUser>) => void;
  refresh: () => Promise<void>;
};

const UserContext = createContext<Ctx | null>(null);

export function UserProvider({
  initialUser,
  initialUsage,
  aiReady,
  children,
}: {
  initialUser: ClientUser;
  initialUsage: ClientUsage;
  aiReady: boolean;
  children: React.ReactNode;
}) {
  const [user, setUserState] = useState(initialUser);
  const [usage, setUsage] = useState(initialUsage);

  const setUser = useCallback((patch: Partial<ClientUser>) => {
    setUserState((prev) => ({ ...prev, ...patch }));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) setUserState(data.user);
      if (data.usage) setUsage(data.usage);
    } catch {
      /* offline */
    }
  }, []);

  const value = useMemo(
    () => ({ user, usage, aiReady, setUser, refresh }),
    [user, usage, aiReady, setUser, refresh],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
