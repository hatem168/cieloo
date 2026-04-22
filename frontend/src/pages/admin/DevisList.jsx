import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import {
  FolderOpen,
  Plus,
  Search,
  Copy,
  Trash2,
  CheckCircle2,
  Send,
  PencilLine,
  FileText,
  Sparkles,
} from "lucide-react";
import { PageHeader, Card } from "@/components/common/UI";
import { fmtEUR, STATUS_LABELS, STATUS_TONES } from "@/lib/store";

export default function DevisList() {
  const { devisList, activeId, newDevis, switchDevis, duplicateDevis, removeDevis, changeStatus } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return devisList.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (d.clientName || "").toLowerCase().includes(q) ||
        (d.numero || "").toLowerCase().includes(q) ||
        (d.contractName || "").toLowerCase().includes(q)
      );
    });
  }, [devisList, query, statusFilter]);

  const openDevis = (id) => {
    switchDevis(id);
    navigate("/admin/client");
  };

  const handleCreate = () => {
    newDevis();
    navigate("/admin/client");
  };

  const handleDuplicate = (id) => {
    duplicateDevis(id);
    navigate("/admin/client");
  };

  return (
    <div>
      <PageHeader
        icon={FolderOpen}
        title="Mes Devis"
        subtitle={`${devisList.length} offre(s) enregistrée(s) dans ce navigateur`}
        action={
          <button
            onClick={handleCreate}
            data-testid="devis-new-btn"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Plus size={14} /> Nouveau devis
          </button>
        }
      />

      <Card
        title="Historique des offres"
        subtitle="Rappelez, dupliquez ou archivez une offre existante"
      >
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par client, n° offre, titre..."
              data-testid="devis-search-input"
              className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <FilterPill active={statusFilter === "all"} onClick={() => setStatusFilter("all")} testid="filter-all">
              Tous
            </FilterPill>
            <FilterPill active={statusFilter === "brouillon"} onClick={() => setStatusFilter("brouillon")} testid="filter-brouillon">
              Brouillons
            </FilterPill>
            <FilterPill active={statusFilter === "envoye"} onClick={() => setStatusFilter("envoye")} testid="filter-envoye">
              Envoyés
            </FilterPill>
            <FilterPill active={statusFilter === "signe"} onClick={() => setStatusFilter("signe")} testid="filter-signe">
              Signés
            </FilterPill>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/40 py-16 text-center">
            <Sparkles size={32} className="mx-auto text-slate-300 mb-3" />
            <div className="text-sm text-slate-500">
              {devisList.length === 0
                ? "Aucun devis enregistré. Créez-en un pour commencer."
                : "Aucun résultat pour votre recherche."}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 overflow-hidden" data-testid="devis-list">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <Th className="text-left">Offre / Client</Th>
                  <Th className="text-left w-40">N° Offre</Th>
                  <Th className="text-left w-28">Date</Th>
                  <Th className="text-right w-32">Total HT / mois</Th>
                  <Th className="text-center w-28">Statut</Th>
                  <Th className="text-right w-44">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((d) => {
                  const isActive = d.id === activeId;
                  return (
                    <tr
                      key={d.id}
                      data-testid={`devis-row-${d.id}`}
                      className={`transition-colors ${isActive ? "bg-blue-50/50" : "bg-white hover:bg-slate-50/60"}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {isActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold uppercase tracking-wide">
                              En cours
                            </span>
                          )}
                          <div>
                            <div className="font-display font-semibold text-slate-900 text-sm">
                              {d.clientName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {d.contractName || "—"} · {d.modulesCount} module(s)
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 nums font-mono">{d.numero || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 nums">
                        {d.date ? new Date(d.date).toLocaleDateString("fr-FR") : "—"}
                      </td>
                      <td className="px-4 py-3 text-right nums font-display font-semibold text-slate-900">
                        {fmtEUR(d.monthlyNet || 0)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge
                          status={d.status}
                          onChange={(next) => changeStatus(d.id, next)}
                          testid={`status-${d.id}`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <IconButton
                            icon={PencilLine}
                            title="Ouvrir / Rappeler"
                            testid={`open-${d.id}`}
                            tone="blue"
                            onClick={() => openDevis(d.id)}
                          />
                          <IconButton
                            icon={Copy}
                            title="Dupliquer"
                            testid={`dup-${d.id}`}
                            onClick={() => handleDuplicate(d.id)}
                          />
                          <IconButton
                            icon={FileText}
                            title="Voir Pro Forma"
                            testid={`pf-${d.id}`}
                            onClick={() => {
                              switchDevis(d.id);
                              navigate("/proforma");
                            }}
                          />
                          <IconButton
                            icon={Trash2}
                            title="Supprimer"
                            tone="red"
                            testid={`del-${d.id}`}
                            onClick={() => setConfirmDelete(d.id)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal de confirmation suppression */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          onClick={() => setConfirmDelete(null)}
          data-testid="confirm-delete-modal"
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Supprimer ce devis ?
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Cette action est <strong>définitive</strong>. L'offre sera retirée de votre historique local.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                data-testid="confirm-cancel-btn"
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  removeDevis(confirmDelete);
                  setConfirmDelete(null);
                }}
                data-testid="confirm-delete-btn"
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Trash2 size={14} /> Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Th({ children, className = "" }) {
  return (
    <th className={`px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 ${className}`}>
      {children}
    </th>
  );
}

function FilterPill({ active, onClick, children, testid }) {
  return (
    <button
      onClick={onClick}
      data-testid={testid}
      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
        active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status, onChange, testid }) {
  return (
    <select
      value={status || "brouillon"}
      onChange={(e) => onChange(e.target.value)}
      data-testid={testid}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer outline-none ${
        STATUS_TONES[status || "brouillon"]
      }`}
    >
      {Object.keys(STATUS_LABELS).map((k) => (
        <option key={k} value={k}>
          {STATUS_LABELS[k]}
        </option>
      ))}
    </select>
  );
}

function IconButton({ icon: Icon, title, onClick, tone = "slate", testid }) {
  const tones = {
    slate: "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
    blue: "text-blue-600 hover:bg-blue-50 hover:text-blue-700",
    red: "text-slate-400 hover:bg-red-50 hover:text-red-600",
  };
  return (
    <button
      onClick={onClick}
      title={title}
      data-testid={testid}
      className={`p-2 rounded-md transition-colors ${tones[tone]}`}
    >
      <Icon size={14} />
    </button>
  );
}
