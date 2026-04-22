import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import {
  loadArchive,
  updateActiveState,
  createDevis,
  switchDevisIn,
  duplicateDevisIn,
  deleteDevisIn,
  setDevisStatus,
  saveArchive,
  computeTotals,
  DEFAULT_STATE,
} from "@/lib/store";

const AppCtx = createContext(null);

export function AppProvider({ children }) {
  const [archive, setArchive] = useState(() => loadArchive());
  const [draft, setDraft] = useState(() => archive.data[archive.activeId] || JSON.parse(JSON.stringify(DEFAULT_STATE)));
  const [auth, setAuth] = useState(() => sessionStorage.getItem("cieloo_auth") || null);

  const state = archive.data[archive.activeId];

  // When active devis switches (or archive replaced), re-sync draft
  useEffect(() => {
    const active = archive.data[archive.activeId];
    if (active) setDraft(JSON.parse(JSON.stringify(active)));
  }, [archive.activeId]); // eslint-disable-line react-hooks/exhaustive-deps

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
    setDraft((prev) => (typeof patch === "function" ? patch(prev) : { ...prev, ...patch }));
  }, []);

  const commitDraft = useCallback(() => {
    setArchive((prev) => updateActiveState(prev, draft));
  }, [draft]);

  const commitPartial = useCallback(
    (partial) => {
      setArchive((prev) => updateActiveState(prev, { ...prev.data[prev.activeId], ...partial }));
      setDraft((prev) => ({ ...prev, ...partial }));
    },
    []
  );

  const resetAll = useCallback(() => {
    localStorage.removeItem("cieloo_v12");
    const fresh = loadArchive();
    setArchive(fresh);
  }, []);

  // --- Archive (multi-devis) actions ---
  const newDevis = useCallback(() => {
    setArchive((prev) => createDevis(prev));
  }, []);

  const switchDevis = useCallback((id) => {
    setArchive((prev) => switchDevisIn(prev, id));
  }, []);

  const duplicateDevis = useCallback((id) => {
    setArchive((prev) => duplicateDevisIn(prev, id));
  }, []);

  const removeDevis = useCallback((id) => {
    setArchive((prev) => deleteDevisIn(prev, id));
  }, []);

  const changeStatus = useCallback((id, status) => {
    setArchive((prev) => setDevisStatus(prev, id, status));
  }, []);

  const totals = useMemo(() => computeTotals(state || DEFAULT_STATE), [state]);
  const draftTotals = useMemo(() => computeTotals(draft), [draft]);

  const value = {
    // Legacy API (unchanged)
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
    // Multi-devis API
    archive,
    activeId: archive.activeId,
    devisList: archive.list,
    newDevis,
    switchDevis,
    duplicateDevis,
    removeDevis,
    changeStatus,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
