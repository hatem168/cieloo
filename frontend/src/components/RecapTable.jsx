import React from "react";
import { fmtEUR, fmtTND } from "@/lib/store";

/**
 * Recap table — structure :
 * Columns: Libellé | Qté | PU (€) | Remise | Équiv. (TND) | Total HT (€)
 *
 * Modules:
 *   Module Négoce          1    30 €    -         ..TND     30 €
 *   └ Utilisateurs Négoce  N    10 €    -         ..TND     N×10€
 *
 * POS (multi-enseignes):
 *   Module POS — Carrefour Tunis     1    30 €    -        ..TND   30 €
 *   └ Caisses sup. — Carrefour Tunis 2    10 €    -        ..TND   20 €
 *   └ Remise POS — Carrefour Tunis   -    -       -5 €     ..TND   -5 €
 *
 * Formation:
 *   Formation Back Office      1×½j  120€  -         ..TND    120€
 *   Formation Front Office     1×½j  90€   -         ..TND    90€
 */
export default function RecapTable({ state, totals }) {
  const sym = state.currency.sym;
  const mono = state.displayMode === "mono";

  const rowCell = (r) => {
    const puStr = r.pu != null ? fmtEUR(r.pu) : "—";
    const remStr =
      r.isRemise
        ? <span className="text-emerald-700 font-semibold">−{fmtEUR(r.remise)}</span>
        : r.remise > 0
        ? <span className="text-emerald-700 font-medium">−{fmtEUR(r.remise)}</span>
        : <span className="text-slate-300">—</span>;
    const totalAmount = r.isRemise ? r.net : r.net;
    const equiv = fmtTND(Math.abs(totalAmount), state);
    return (
      <tr key={r.key} className={r.sub ? "bg-slate-50/60" : r.isRemise ? "bg-emerald-50/40" : "bg-white"}>
        <td className={`px-4 py-3 ${r.sub || r.isRemise ? "pl-10 relative" : ""}`}>
          {(r.sub || r.isRemise) && (
            <>
              <span className="absolute left-4 top-0 bottom-1/2 border-l border-slate-300 w-px" aria-hidden />
              <span className="absolute left-4 top-1/2 border-t border-slate-300 w-4 h-px" aria-hidden />
            </>
          )}
          <div
            className={`${
              r.sub || r.isRemise
                ? "text-xs " + (r.isRemise ? "text-emerald-700 font-semibold" : "text-slate-600")
                : "text-sm font-semibold text-slate-900"
            }`}
          >
            {r.label}
          </div>
        </td>
        <td className="px-4 py-3 text-sm text-center nums text-slate-700">
          {r.qty ?? "—"}
        </td>
        <td className="px-4 py-3 text-sm text-right nums text-slate-700">{puStr}</td>
        <td className="px-4 py-3 text-sm text-right nums">{remStr}</td>
        {!mono && (
          <td className="px-4 py-3 text-xs text-right nums text-slate-500">
            {r.isRemise ? "−" : ""}
            {equiv}
          </td>
        )}
        <td
          className={`px-4 py-3 text-sm text-right nums font-semibold ${
            r.isRemise ? "text-emerald-700" : "text-slate-900"
          }`}
        >
          {r.isRemise ? "−" : ""}
          {fmtEUR(Math.abs(totalAmount))}
        </td>
      </tr>
    );
  };

  // Build modules rows (modules + user sub-row after first, + POS instances)
  const modulesRows = [];
  totals.moduleRows.forEach((m) => {
    modulesRows.push({ key: "m-" + m.id, ...m });
    const userSub = totals.moduleUserSubRows.find((u) => u.hostId === m.id);
    if (userSub) {
      modulesRows.push({ key: "u-" + m.id, sub: true, ...userSub });
    }
  });
  totals.posInstances.forEach((p) => {
    modulesRows.push({ key: "p-bo-" + p.id, ...p.backOfficeRow });
    modulesRows.push({ key: "p-main-" + p.id, ...p.mainRow });
    if (p.subRow) modulesRows.push({ key: "p-sub-" + p.id, sub: true, ...p.subRow });
  });

  // Formation rows (reused)
  const formationRows = [];
  if (totals.formBO?.visible) {
    formationRows.push({
      key: "formBO",
      label: totals.formBO.titre,
      qty: totals.formBO.qty + " × ½ j",
      pu: totals.formBO.prix,
      remise: totals.formBO.rem,
      net: totals.formBO.net,
    });
  }
  if (totals.formPOS?.visible) {
    formationRows.push({
      key: "formPOS",
      label: totals.formPOS.titre,
      qty: totals.formPOS.qty + " × ½ j",
      pu: totals.formPOS.prix,
      remise: totals.formPOS.rem,
      net: totals.formPOS.net,
    });
  }

  const installation = totals.installLine?.visible ? totals.installLine : null;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200" data-testid="recap-table">
      <table className="w-full">
        <thead>
          <tr className="bg-slate-50">
            <Th className="text-left">Libellé</Th>
            <Th className="text-center w-20">Qté</Th>
            <Th className="text-right w-24">PU (€)</Th>
            <Th className="text-right w-28">Remise</Th>
            {!mono && <Th className="text-right w-32">Équiv. ({sym})</Th>}
            <Th className="text-right w-32">Total HT</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <SectionRow colSpan={mono ? 5 : 6}>Modules — Abonnement mensuel HT</SectionRow>
          {modulesRows.length === 0 && (
            <EmptyRow colSpan={mono ? 5 : 6}>Aucun module sélectionné</EmptyRow>
          )}
          {modulesRows.map(rowCell)}

          {totals.globalRemise > 0 && (
            <tr className="bg-emerald-50/40">
              <td className="px-4 py-2.5 text-sm text-emerald-700 font-medium" colSpan={3}>
                Remise globale abonnement ({state.rMensPct ? state.rMensPct + "%" : "montant"})
              </td>
              <td className="px-4 py-2.5 text-sm text-right nums text-emerald-700 font-semibold">
                −{fmtEUR(totals.globalRemise)}
              </td>
              {!mono && (
                <td className="px-4 py-2.5 text-xs text-right nums text-emerald-700">
                  −{fmtTND(totals.globalRemise, state)}
                </td>
              )}
              <td className="px-4 py-2.5 text-sm text-right nums font-semibold text-emerald-700">
                −{fmtEUR(totals.globalRemise)}
              </td>
            </tr>
          )}

          <tr className="bg-slate-50">
            <td className="px-4 py-3 text-sm font-semibold text-slate-900" colSpan={4}>
              Sous-total Abonnement mensuel HT
            </td>
            {!mono && (
              <td className="px-4 py-3 text-xs text-right nums text-slate-500">
                {fmtTND(totals.mensNet, state)}
              </td>
            )}
            <td className="px-4 py-3 text-right nums font-bold text-blue-700">
              {fmtEUR(totals.mensNet)}
              <span className="text-xs text-slate-500 font-normal"> / mois</span>
            </td>
          </tr>

          {/* Formation */}
          <SectionRow colSpan={mono ? 5 : 6}>Formation — Prestations uniques</SectionRow>
          {formationRows.length === 0 && (
            <EmptyRow colSpan={mono ? 5 : 6}>Aucune formation activée</EmptyRow>
          )}
          {formationRows.map((r) => rowCell({ ...r, key: r.key }))}
        </tbody>

        <tfoot className="bg-slate-50">
          <tr>
            <td colSpan={mono ? 5 : 6} className="px-4 py-4">
              <TotalsTree state={state} totals={totals} installation={installation} />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function Th({ children, className = "" }) {
  return (
    <th
      className={`px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

function SectionRow({ children, colSpan }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-2 bg-slate-100/70 text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-700"
      >
        {children}
      </td>
    </tr>
  );
}

function EmptyRow({ children, colSpan }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-4 text-center text-sm text-slate-400 italic">
        {children}
      </td>
    </tr>
  );
}

function TotalsTree({ state, totals, installation }) {
  const mono = state.displayMode === "mono";
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5" data-testid="totals-tree">
      <div className="font-display text-sm font-semibold text-slate-900 mb-3 tracking-tight">
        TOTAL SERVICES &amp; INSTALLATION
      </div>
      <ul className="text-sm space-y-1.5 text-slate-700 font-mono nums">
        <li className="flex items-center gap-2">
          <span className="text-slate-400">├──</span>
          <span className="flex-1">Installation</span>
          <span className="text-slate-500 text-xs">Forfait :</span>
          <span className="font-semibold text-slate-900">{fmtEUR(installation?.net || 0)}</span>
          {!mono && (
            <span className="text-slate-400 text-xs">({fmtTND(installation?.net || 0, state)})</span>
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

      <div className="h-px bg-slate-200 my-4" />

      <div className="flex items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-4 text-white">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-100">Total Général HT</div>
          <div className="text-xs text-blue-100 mt-0.5">Abonnement + Services &amp; Installation</div>
        </div>
        <div className="text-right">
          <div className="font-display text-2xl font-bold nums">{fmtEUR(totals.grandNet)}</div>
          {!mono && (
            <div className="text-xs text-blue-100 nums mt-0.5">≈ {fmtTND(totals.grandNet, state)}</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4 text-xs">
        <KV k="Total HT" v={fmtEUR(totals.grandNet)} />
        <KV k={`TVA (${totals.tva}%)`} v={fmtEUR(totals.grandTva)} />
        <KV k="Total TTC" v={fmtEUR(totals.grandTtc)} accent />
      </div>
    </div>
  );
}

function KV({ k, v, accent }) {
  return (
    <div
      className={`rounded-lg border p-3 ${accent ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-white"}`}
    >
      <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500">{k}</div>
      <div
        className={`font-display font-semibold nums mt-1 ${accent ? "text-blue-700" : "text-slate-900"}`}
      >
        {v}
      </div>
    </div>
  );
}
