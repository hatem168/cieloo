import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Eye, Printer, ExternalLink, FileDown, Building2, Package, Sparkles } from "lucide-react";
import { PageHeader, Card } from "@/components/common/UI";
import { fmtEUR, fmtTND, fmtNumber, MODULES_DEF } from "@/lib/store";
import RecapTable from "@/components/RecapTable";

export default function ApercuPanel() {
  const { state, totals } = useApp();
  const navigate = useNavigate();
  const { client, contrat, currency } = state;
  const modNames = [
    ...totals.moduleRows.map((m) => m.label.replace("Module ", "")),
    ...totals.posInstances.map((p) => "POS" + (p.name ? " (" + p.name + ")" : "")),
  ].join(" + ");

  return (
    <div>
      <PageHeader
        icon={Eye}
        title="Aperçu & Export"
        subtitle="Synthèse consolidée de l'offre et génération de la proposition commerciale"
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => navigate("/prospect")}
              data-testid="apercu-open-prospect"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ExternalLink size={14} /> Vue Prospect
            </button>
            <button
              onClick={() => navigate("/proforma")}
              data-testid="apercu-open-proforma"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Printer size={14} /> Pro Forma / PDF
            </button>
          </div>
        }
      />

      {/* Synthesis cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <SynthCard
          icon={Building2}
          label="Client"
          value={client.raison || "—"}
          sub={client.enseigne || client.adresse}
        />
        <SynthCard
          icon={Package}
          label="Modules retenus"
          value={modNames || "Aucun"}
          sub={`${totals.moduleRows.length + totals.posInstances.length} module(s) · ${totals.totalExtraUsers} utilisateurs supp.`}
        />
        <SynthCard
          icon={Sparkles}
          label="Offre"
          value={contrat.numero || "—"}
          sub={contrat.nom || "Nom non défini"}
          accent
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Stat label="Abonnement HT / mois" value={fmtEUR(totals.mensNet)} sub={`≈ ${fmtTND(totals.mensNet, state)}`} />
        <Stat label="Services & Installation HT" value={fmtEUR(totals.sfNet)} sub={`≈ ${fmtTND(totals.sfNet, state)}`} />
        <Stat label="Total général HT" value={fmtEUR(totals.grandNet)} sub={`TTC ${fmtNumber(totals.grandTtc)} € · ≈ ${fmtTND(totals.grandNet, state)}`} primary />
      </div>

      <Card title="Récapitulatif de l'offre" subtitle={`Taux de change appliqué : 1 € = ${currency.taux} ${currency.sym}`}>
        <RecapTable state={state} totals={totals} />
      </Card>

      <div className="mt-6 flex items-center gap-2 flex-wrap">
        <button
          onClick={() => navigate("/proforma")}
          data-testid="apercu-pdf-btn"
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          <FileDown size={16} /> Générer le Pro Forma PDF
        </button>
      </div>
    </div>
  );
}

function SynthCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-blue-100 bg-blue-50/40" : "border-slate-200 bg-white"}`}>
      <div className={`flex items-center gap-2 mb-2 ${accent ? "text-blue-600" : "text-slate-400"}`}>
        <Icon size={14} />
        <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">{label}</span>
      </div>
      <div className="font-display font-semibold text-slate-900 text-sm truncate">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1 truncate">{sub}</div>}
    </div>
  );
}

function Stat({ label, value, sub, primary }) {
  return (
    <div className={`rounded-xl p-5 border ${primary ? "bg-[#0B1220] border-[#1e2a45] text-white" : "bg-white border-slate-200"}`}>
      <div className={`text-[10px] font-semibold uppercase tracking-[0.15em] mb-2 ${primary ? "text-slate-400" : "text-slate-500"}`}>{label}</div>
      <div className={`font-display font-semibold nums ${primary ? "text-white text-2xl" : "text-slate-900 text-xl"}`}>{value}</div>
      {sub && <div className={`text-xs mt-1 nums ${primary ? "text-slate-400" : "text-slate-500"}`}>{sub}</div>}
    </div>
  );
}
