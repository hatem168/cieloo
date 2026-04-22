import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { ArrowLeft, Printer, FileDown } from "lucide-react";
import { fmtEUR, fmtTND, addDays, autoNumero, LEGAL_CLAUSE } from "@/lib/store";

export default function ProForma() {
  const { state, totals } = useApp();
  const navigate = useNavigate();
  const { client, contrat, currency } = state;
  const mono = state.displayMode === "mono";

  const dateObj = contrat.date ? new Date(contrat.date) : new Date();
  const validDate = addDays(contrat.date, parseInt(contrat.validite) || 30);
  const numero = contrat.numero || autoNumero();

  const print = () => window.print();

  const modNames = [
    ...totals.moduleRows.map((m) => m.label.replace("Module ", "")),
    ...totals.posInstances.map((p) => "POS" + (p.name ? " (" + p.name + ")" : "")),
  ].join(" + ") || "—";

  const totalEnseignes = totals.posInstances.length;
  const totalCaisses = totals.posInstances.reduce((s, p) => s + (p.caissesTotal || 0), 0);

  return (
    <div className="min-h-screen bg-slate-100 py-10">
      <div className="max-w-4xl mx-auto px-6 mb-5 flex items-center justify-between no-print">
        <button
          onClick={() => navigate("/admin/apercu")}
          data-testid="proforma-back-btn"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft size={16} /> Retour
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={print}
            data-testid="proforma-print-btn"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Printer size={16} /> Imprimer
          </button>
          <button
            onClick={print}
            data-testid="proforma-pdf-btn"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <FileDown size={16} /> Télécharger PDF
          </button>
        </div>
      </div>

      <div
        className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden print-page proforma-page"
        data-testid="proforma-doc"
      >
        {/* Header */}
        <header className="bg-[#0B1220] text-white px-10 py-7 flex items-start justify-between">
          <div>
            <div className="font-display text-3xl tracking-tight">
              <span className="font-bold text-white">Ciel</span>
              <span className="font-light italic text-blue-400">Oo</span>
            </div>
            <div className="text-[10px] font-semibold tracking-[0.2em] text-slate-400 mt-1 uppercase">
              ERP Cloud
            </div>
          </div>
          <div className="text-right">
            <div className="inline-block bg-blue-500/20 text-blue-300 text-[10px] font-semibold tracking-[0.18em] uppercase px-3 py-1 rounded-full mb-2">
              Offre commerciale
            </div>
            <h1 className="font-display text-4xl font-bold">
              PRO <span className="text-blue-400 font-light">FORMA</span>
            </h1>
          </div>
        </header>

        {/* Meta + Client */}
        <div className="px-10 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-lg border-l-4 border-blue-600 bg-slate-50/70 px-5 py-4">
            <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-1">Client</div>
            <div className="font-display font-semibold text-lg text-slate-900">{client.raison || "—"}</div>
            {client.enseigne && <div className="text-sm text-slate-600">{client.enseigne}</div>}
            {client.adresse && <div className="text-xs text-slate-500 mt-1">{client.adresse}</div>}
            {(client.tel || client.email) && (
              <div className="text-xs text-slate-500 mt-1">
                {[client.tel, client.email].filter(Boolean).join(" · ")}
              </div>
            )}
          </div>
          <div className="rounded-lg bg-slate-50/70 px-5 py-4 space-y-1.5 text-sm">
            <Row label="N° Offre" value={numero} />
            <Row label="Date" value={dateObj.toLocaleDateString("fr-FR")} />
            <Row label="Validité" value={`Jusqu'au ${validDate.toLocaleDateString("fr-FR")}`} />
            {!mono && <Row label="Taux de change" value={`1 € = ${currency.taux} ${currency.sym}`} />}
            <Row label="Mode d'affichage" value={mono ? "Mono-devise (EUR)" : `Multi-devise (EUR + ${currency.sym})`} />
          </div>
        </div>

        {/* Modules */}
        <Section title="Abonnement Mensuel — Détail des Modules">
          <div className="rounded-lg border border-slate-200 bg-slate-50/50 px-5 py-3 mb-4">
            <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Composition</div>
            <div className="font-display font-semibold text-slate-900 mt-1">{modNames}</div>
            <div className="text-xs text-blue-600 mt-1">
              {totals.moduleRows.length + totalEnseignes} module(s) · {totals.totalExtraUsers} utilisateur(s) supp. · {totals.totalIncludedUsers} admin(s) inclus
              {totalEnseignes > 0 && ` · ${totalEnseignes} enseigne(s) POS · ${totalCaisses} caisse(s)`}
            </div>
          </div>

          <PFTable
            headers={
              mono
                ? ["Libellé", "Qté", "PU (€)", "Remise", "Total HT"]
                : ["Libellé", "Qté", "PU (€)", "Remise", `Équiv. ${currency.sym}`, "Total HT"]
            }
          >
            {buildModuleRows(totals).map((r, i) => (
              <PFRow key={i} r={r} state={state} mono={mono} />
            ))}
            {totals.globalRemise > 0 && (
              <tr className="bg-emerald-50/40">
                <td colSpan={3} className="px-4 py-2 text-sm text-emerald-700 font-medium">
                  Remise globale abonnement
                </td>
                <td className="px-4 py-2 text-sm text-right nums text-emerald-700 font-semibold">
                  −{fmtEUR(totals.globalRemise)}
                </td>
                {!mono && (
                  <td className="px-4 py-2 text-xs text-right nums text-emerald-700">
                    −{fmtTND(totals.globalRemise, state)}
                  </td>
                )}
                <td className="px-4 py-2 text-sm text-right nums font-semibold text-emerald-700">
                  −{fmtEUR(totals.globalRemise)}
                </td>
              </tr>
            )}
            <tr className="bg-slate-50">
              <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-slate-900">
                Sous-total Abonnement HT / mois
              </td>
              {!mono && (
                <td className="px-4 py-3 text-xs text-right nums text-slate-500">
                  {fmtTND(totals.mensNet, state)}
                </td>
              )}
              <td className="px-4 py-3 text-right nums font-bold text-blue-700">
                {fmtEUR(totals.mensNet)}
              </td>
            </tr>
          </PFTable>
        </Section>

        {/* Formation */}
        <Section title="Services & Installation — Prestations uniques">
          <PFTable
            headers={
              mono
                ? ["Libellé", "Qté", "PU (€)", "Remise", "Total HT"]
                : ["Libellé", "Qté", "PU (€)", "Remise", `Équiv. ${currency.sym}`, "Total HT"]
            }
          >
            {totals.installLine?.visible && (
              <PFRow
                r={{
                  label: totals.installLine.titre,
                  qty: "Forfait",
                  pu: totals.installLine.prix,
                  remise: totals.installLine.rem,
                  net: totals.installLine.net,
                }}
                state={state}
                mono={mono}
              />
            )}
            {totals.formBO?.visible && (
              <PFRow
                r={{
                  label: totals.formBO.titre,
                  qty: `${totals.formBO.qty} × ½ j`,
                  pu: totals.formBO.prix,
                  remise: totals.formBO.rem,
                  net: totals.formBO.net,
                }}
                state={state}
                mono={mono}
              />
            )}
            {totals.formPOS?.visible && (
              <PFRow
                r={{
                  label: totals.formPOS.titre,
                  qty: `${totals.formPOS.qty} × ½ j`,
                  pu: totals.formPOS.prix,
                  remise: totals.formPOS.rem,
                  net: totals.formPOS.net,
                }}
                state={state}
                mono={mono}
              />
            )}
            <tr className="bg-slate-50">
              <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-slate-900">
                Sous-total Services &amp; Installation HT
              </td>
              {!mono && (
                <td className="px-4 py-3 text-xs text-right nums text-slate-500">
                  {fmtTND(totals.sfNet, state)}
                </td>
              )}
              <td className="px-4 py-3 text-right nums font-bold text-blue-700">
                {fmtEUR(totals.sfNet)}
              </td>
            </tr>
          </PFTable>

          {/* Totals tree */}
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/50 p-5">
            <div className="font-display text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
              Total Services &amp; Installation
            </div>
            <ul className="text-sm space-y-1.5 text-slate-700 nums font-mono">
              <li className="flex items-center gap-2">
                <span className="text-slate-400">├──</span>
                <span className="flex-1">Installation</span>
                <span className="text-slate-500 text-xs">Forfait :</span>
                <span className="font-semibold text-slate-900">{fmtEUR(totals.installNet)}</span>
                {!mono && (
                  <span className="text-slate-400 text-xs">({fmtTND(totals.installNet, state)})</span>
                )}
              </li>
              <li>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">└──</span>
                  <span className="flex-1">Formation</span>
                  <span className="font-semibold text-slate-900">{fmtEUR(totals.formationTotal)}</span>
                  {!mono && (
                    <span className="text-slate-400 text-xs">({fmtTND(totals.formationTotal, state)})</span>
                  )}
                </div>
                <ul className="ml-6 mt-1 space-y-1">
                  {totals.formBO?.visible && (
                    <li className="flex items-center gap-2">
                      <span className="text-slate-400">├──</span>
                      <span className="flex-1 text-slate-600">Back Office</span>
                      <span className="font-semibold text-slate-900">{fmtEUR(totals.formBONet)}</span>
                      {!mono && (
                        <span className="text-slate-400 text-xs">({fmtTND(totals.formBONet, state)})</span>
                      )}
                    </li>
                  )}
                  {totals.formPOS?.visible && (
                    <li className="flex items-center gap-2">
                      <span className="text-slate-400">└──</span>
                      <span className="flex-1 text-slate-600">Front Office</span>
                      <span className="font-semibold text-slate-900">{fmtEUR(totals.formPOSNet)}</span>
                      {!mono && (
                        <span className="text-slate-400 text-xs">({fmtTND(totals.formPOSNet, state)})</span>
                      )}
                    </li>
                  )}
                </ul>
              </li>
            </ul>
          </div>
        </Section>

        {/* Grand total */}
        <div className="px-10 pb-8">
          <div className="rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-blue-100">Total Général</div>
              <div className="text-xs text-blue-100 mt-0.5">
                Abonnement mensuel + Services &amp; Installation
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-blue-100">HT</div>
              <div className="font-display font-bold text-3xl nums">{fmtEUR(totals.grandNet)}</div>
              {!mono && (
                <div className="text-xs text-blue-100 nums">≈ {fmtTND(totals.grandNet, state)}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <KV k="Total HT" v={fmtEUR(totals.grandNet)} />
            <KV k={`TVA (${totals.tva}%)`} v={fmtEUR(totals.grandTva)} />
            <KV k="Total TTC" v={fmtEUR(totals.grandTtc)} accent />
          </div>
        </div>

        {/* Observations */}
        {(state.contrat.observations || "").trim() && (
          <div className="px-10 pb-2">
            <div className="rounded-lg border-l-4 border-amber-400 bg-amber-50/50 px-5 py-4" data-testid="proforma-observations">
              <div className="text-[10px] uppercase tracking-[0.15em] text-amber-700 font-semibold mb-1">
                Observations
              </div>
              <div className="text-sm text-slate-800 whitespace-pre-wrap">
                {state.contrat.observations}
              </div>
            </div>
          </div>
        )}

        {/* Accord + Clause contractuelle */}
        <div className="border-t-2 border-dashed border-slate-200 px-10 py-8">
          <h3 className="font-display font-semibold text-sm uppercase tracking-[0.15em] text-blue-700 mb-4">
            Bon pour accord
          </h3>

          {/* Clause contractuelle obligatoire */}
          <div
            className="rounded-lg border-2 border-slate-300 bg-slate-50 px-5 py-4 mb-6"
            data-testid="proforma-legal-clause"
          >
            <div className="text-[10px] uppercase tracking-[0.15em] text-slate-600 font-semibold mb-2">
              Engagement contractuel
            </div>
            <p className="text-xs text-slate-800 leading-relaxed italic">
              « {LEGAL_CLAUSE} »
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <SignField label="Nom du client / représentant" />
              <div className="mt-4">
                <SignField label="Date" />
              </div>
              <p className="text-[10px] text-slate-500 italic mt-3">
                Mention manuscrite « Lu et approuvé — Bon pour commande ferme et irrévocable pour 36 mois »
              </p>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">
                Cachet &amp; Signature
              </div>
              <div className="h-28 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400 italic">
                Cachet de l'entreprise &amp; Signature
              </div>
            </div>
          </div>
        </div>

        <footer className="bg-slate-50 border-t border-slate-200 px-10 py-5 text-xs text-slate-500">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <strong className="text-slate-700">CielOo ERP</strong> — La solution cloud pour votre commerce
            </div>
            <div>contact@cieloo.com · Assistance 7j/7</div>
          </div>
        </footer>
      </div>

      <div className="h-16" />
    </div>
  );
}

// ---------- helpers ----------
function buildModuleRows(totals) {
  const rows = [];
  totals.moduleRows.forEach((m) => {
    rows.push({ ...m, kind: "module" });
    const userSub = totals.moduleUserSubRows.find((u) => u.hostId === m.id);
    if (userSub) rows.push({ ...userSub, kind: "sub" });
  });
  totals.posInstances.forEach((p) => {
    rows.push({ ...p.backOfficeRow, kind: "module" });
    rows.push({ ...p.mainRow, kind: "module" });
    if (p.subRow) rows.push({ ...p.subRow, kind: "sub" });
  });
  return rows;
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="font-semibold text-slate-900">{value}</span>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="px-10 pb-6">
      <div className="font-display text-sm font-semibold uppercase tracking-[0.15em] text-blue-700 border-b border-slate-200 pb-2 mb-4">
        {title}
      </div>
      {children}
    </section>
  );
}

function PFTable({ headers, children }) {
  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-slate-100">
            {headers.map((h, i) => (
              <th
                key={i}
                className={`px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600 ${
                  i === 0 ? "text-left" : i === 1 ? "text-center" : "text-right"
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

function PFRow({ r, state, mono }) {
  const sub = r.kind === "sub";
  const isRemise = r.kind === "remise" || r.isRemise;
  const puStr = r.pu != null ? fmtEUR(r.pu) : "—";
  const remiseStr = isRemise
    ? "—"
    : r.remise > 0
    ? "−" + fmtEUR(r.remise)
    : "—";
  const equiv = fmtTND(Math.abs(r.net || 0), state);
  const total = isRemise ? "−" + fmtEUR(Math.abs(r.net)) : fmtEUR(r.net);
  return (
    <tr className={isRemise ? "bg-emerald-50/40" : sub ? "bg-slate-50/60" : "bg-white"}>
      <td
        className={`px-4 py-2.5 ${
          sub || isRemise ? "pl-10" : ""
        } ${sub ? "text-xs text-slate-600" : isRemise ? "text-xs text-emerald-700 font-semibold" : "text-sm font-medium text-slate-900"}`}
      >
        {(sub || isRemise) && <span className="text-slate-400 mr-1">└</span>}
        {r.label}
      </td>
      <td className="px-4 py-2.5 text-sm text-center nums text-slate-700">{r.qty ?? "—"}</td>
      <td className="px-4 py-2.5 text-sm text-right nums text-slate-700">{puStr}</td>
      <td
        className={`px-4 py-2.5 text-sm text-right nums ${
          r.remise > 0 && !isRemise ? "text-emerald-700 font-medium" : "text-slate-300"
        }`}
      >
        {remiseStr}
      </td>
      {!mono && (
        <td className="px-4 py-2.5 text-xs text-right nums text-slate-500">
          {isRemise ? "−" : ""}
          {equiv}
        </td>
      )}
      <td
        className={`px-4 py-2.5 text-sm text-right nums font-semibold ${
          isRemise ? "text-emerald-700" : "text-slate-900"
        }`}
      >
        {total}
      </td>
    </tr>
  );
}

function KV({ k, v, accent }) {
  return (
    <div
      className={`rounded-lg border p-3 text-center ${
        accent ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-white"
      }`}
    >
      <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500">{k}</div>
      <div className={`font-display font-semibold nums mt-1 ${accent ? "text-blue-700" : "text-slate-900"}`}>
        {v}
      </div>
    </div>
  );
}

function SignField({ label }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1.5">{label}</div>
      <div className="h-10 border-b-2 border-slate-300" />
    </div>
  );
}
