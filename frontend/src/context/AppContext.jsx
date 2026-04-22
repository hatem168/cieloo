import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { loadState, saveState, DEFAULT_STATE, computeTotals } from "@/lib/store";

const AppCtx = createContext(null);

export function AppProvider({ children }) {
  // Persisted state
  const [state, setState] = useState(() => loadState());
  // Draft state (editable, separate so users can cancel/discard before save)
  const [draft, setDraft] = useState(() => loadState());
  // Auth
  const [auth, setAuth] = useState(() => sessionStorage.getItem("cieloo_auth") || null);

  // Keep draft in sync when state changes (e.g. full reset)
  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(state)));
  }, [state]);

  const login = useCallback((user, pwd) => {
    const USERS = { admin: "cieloo2025", commercial: "cieloo2025" };
    if (USERS[user] && USERS[user] === pwd) {
      sessionStorage.setItem("cieloo_auth", user);
      setAuth(user);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("cieloo_auth");
    setAuth(null);
  }, []);

  const updateDraft = useCallback((patch) => {
    setDraft((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const commitDraft = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, ...draft };
      saveState(next);
      return next;
    });
  }, [draft]);

  const commitPartial = useCallback((partial) => {
    setState((prev) => {
      const next = { ...prev, ...partial };
      saveState(next);
      return next;
    });
    setDraft((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetAll = useCallback(() => {
    localStorage.removeItem("cieloo_v7");
    const fresh = JSON.parse(JSON.stringify(DEFAULT_STATE));
    setState(fresh);
    setDraft(fresh);
  }, []);

  // Computed totals from committed state
  const totals = useMemo(() => computeTotals(state), [state]);
  const draftTotals = useMemo(() => computeTotals(draft), [draft]);

  const value = {
    state,
    draft,
    updateDraft,
    commitDraft,
    commitPartial,
    resetAll,
    totals,
    draftTotals,
    auth,
    login,
    logout,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
