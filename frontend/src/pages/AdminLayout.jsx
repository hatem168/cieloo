import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import {
  Building2,
  FileText,
  Blocks,
  CreditCard,
  Percent,
  Tag,
  Coins,
  Eye,
  LogOut,
  ExternalLink,
  Settings,
  Sparkles,
  FolderOpen,
} from "lucide-react";

const NAV = [
  { section: "Historique", items: [
    { to: "/admin/devis", label: "Mes Devis", icon: FolderOpen, testid: "nav-devis" },
  ]},
  { section: "Offre en cours", items: [
    { to: "/admin/client", label: "Fiche Client", icon: Building2, testid: "nav-client" },
    { to: "/admin/contrat", label: "Contrat & Offre", icon: FileText, testid: "nav-contrat" },
  ]},
  { section: "Paramétrage", items: [
    { to: "/admin/modules", label: "Modules", icon: Blocks, testid: "nav-modules" },
    { to: "/admin/tarifs", label: "Grille tarifaire", icon: CreditCard, testid: "nav-tarifs" },
    { to: "/admin/tva", label: "TVA & Taxes", icon: Percent, testid: "nav-tva" },
    { to: "/admin/remises", label: "Remises", icon: Tag, testid: "nav-remises" },
    { to: "/admin/devises", label: "Devises (EUR↔TND)", icon: Coins, testid: "nav-devises" },
  ]},
  { section: "Finalisation", items: [
    { to: "/admin/apercu", label: "Aperçu & Export", icon: Eye, testid: "nav-apercu" },
  ]},
];

export default function AdminLayout() {
  const { logout, auth, state, devisList, activeId } = useApp();
  const navigate = useNavigate();
  const activeEntry = devisList.find((d) => d.id === activeId);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 flex flex-col bg-[#0B1220] border-r border-slate-900 print:hidden" data-testid="admin-sidebar">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="font-display text-2xl tracking-tight">
            <span className="font-bold text-white">Ciel</span>
            <span className="font-light italic text-blue-400">Oo</span>
          </div>
          <span className="ml-auto text-[9px] font-semibold tracking-[0.15em] text-slate-500 uppercase">ERP</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
          {NAV.map((sec) => (
            <div key={sec.section}>
              <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                {sec.section}
              </div>
              <div className="space-y-0.5">
                {sec.items.map((it) => {
                  const Icon = it.icon;
                  return (
                    <NavLink
                      key={it.to}
                      to={it.to}
                      data-testid={it.testid}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-blue-600/10 text-blue-300 shadow-inner"
                            : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                        }`
                      }
                    >
                      <Icon size={16} strokeWidth={2} />
                      <span>{it.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            onClick={() => navigate("/prospect")}
            data-testid="open-prospect-btn"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-2 text-sm font-semibold text-white transition-colors"
          >
            <ExternalLink size={14} /> Vue Prospect
          </button>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            data-testid="logout-btn"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut size={14} /> Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <Settings size={16} className="text-slate-400 shrink-0" />
            <span className="text-sm font-medium text-slate-700 shrink-0">Back-office commercial</span>
            {activeEntry && (
              <div className="hidden md:flex items-center gap-2 pl-4 ml-2 border-l border-slate-200 min-w-0">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.15em] shrink-0">Devis en cours</span>
                <span
                  className="text-sm font-semibold text-slate-900 truncate max-w-[240px]"
                  data-testid="active-devis-label"
                >
                  {activeEntry.clientName || "Sans nom"}
                </span>
                <span className="text-xs text-slate-400 font-mono shrink-0">
                  {activeEntry.numero}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin/devis")}
              data-testid="header-devis-list-btn"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <FolderOpen size={12} /> Mes Devis
            </button>
            <span className="text-xs text-slate-400">Session</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <Sparkles size={12} /> {auth || "admin"}
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 md:px-8 py-8">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
