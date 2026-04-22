import React from "react";
import { fmtEUR, fmtTND, fmtNumber } from "@/lib/store";

/**
 * Recap table — structured per spec:
 *  Modules:
 *   | Libellé          | Qté | PU (€) | Équivalent (TND) | Total |
 *   | Module X         | 1   | 30 €   | .. TND           | 30 €  |
 *   | └ Utilisateurs X | N   | 10 €   | .. TND           | ..    |
 *
 *  Formation:
 *   | Formation Back Office  | N½ | PU € | ≈ TND | Total |
 *   | Formation Front Office | N½ | PU € | ≈ TND | Total |
 *
 *  Totals block as a tree (Installation + Formation Back/Front)
 */
export default function RecapTable({ state, totals }) {
  const sym = state.currency.sym;

  const row = (r) => {
    const equiv = fmtTND(r.total, state);
    return (
      <tr key={r.key} className={r.sub ? "bg-slate-50/60" : "bg-white"}>
        <td className={`px-4 py-3 ${r.sub ? "pl-10 relative" : ""}`}>
          {r.sub && (
            <span
              className="absolute left-4 top-0 bottom-1/2 border-l border-slate-300 w-px"
              aria-hidden
            />
          )}
          {r.sub && (
            <span
              className="absolute left-4 top-1/2 border-t border-slate-300 w-4 h-px"
              aria-hidden
            />
          )}
          <div className={`${r.sub ? "text-xs text-slate-600" : "text-sm font-semibold text-slate-900"}`}>
            {r.label}
          </div>
          {r.hint && <div className="text-[11px] text-slate-500 mt-0.5">{r.hint}</div>}
        </td>
        <td className="px-4 py-3 text-sm text-center nums text-slate-700">{r.qty}</td>
        <td className="px-4 py-3 text-sm text-right nums text-slate-700">{fmtEUR(r.pu)}</td>
        <td className="px-4 py-3 text-xs text-right nums text-slate-500">{equiv}</td>
        <td className="px-4 py-3 text-sm text-right nums font-semibold text-slate-900">{fmtEUR(r.total)}</td>
      </tr>
    );
  };

  // Build the Modules rows (with user/caisse sub-rows inserted after their host)
  const modulesRows = [];
  const allMods = [
    ...totals.moduleRows,
    ...(totals.posRow ? [totals.posRow] : []),
  ];
  allMods.forEach((m) => {
    modulesRows.push({
      key: "mod-" + m.id,
      label: m.label,
      qty: m.qty,
      pu: m.pu,
      total: m.total,
    });
    if (totals.userSubRow && totals.userSubRow.hostId === m.id) {
      modulesRows.push({
        key: "users-" + m.id,
        sub: true,
        label: totals.userSubRow.label,
        qty: totals.userSubRow.qty,
        pu: totals.userSubRow.pu,
        total: totals.userSubRow.total,
      });
    }
    if (totals.caisseSubRow && totals.caisseSubRow.hostId === m.id) {
      modulesRows.push({
        key: "caisse-" + m.id,
        sub: true,
        label: totals.caisseSubRow.label,
        qty: totals.caisseSubRow.qty,
        pu: totals.caisseSubRow.pu,
        total: totals.caisseSubRow.total,
      });
    }
  });

  // Formation rows
  const formationRows = [];
  if (totals.formBO?.visible) {
    formationRows.push({
      key: "form-bo",
      label: totals.formBO.titre,
      qty: totals.formBO.qty + " × ½ j",
      pu: totals.formBO.prix,
      total: totals.formBO.net,
    });
  }
  if (totals.formPOS?.visible) {
    formationRows.push({
      key: "form-pos",
      label: totals.formPOS.titre,
      qty: totals.formPOS.qty + " × ½ j",
      pu: totals.formPOS.prix,
      total: totals.formPOS.net,
    });
  }

  const installation = totals.installLine?.visible ? totals.installLine : null;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200" data-testid="recap-table">
      <table className="w-full">
        <thead>
          <tr className="bg-slate-50">
            <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">Libellé</th>
            <th className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 w-24">Qté</th>
            <th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 w-28">PU (€)</th>
            <th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 w-36">Équivalent ({sym})</th>
            <th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 w-32">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {/* Modules section */}
          <tr>
            <td colSpan={5} className="px-4 py-2 bg-slate-100/70 text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-700">
              Modules — Abonnement mensuel HT
            </td>
          </tr>
          {modulesRows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-4 text-center text-sm text-slate-400 italic">
                Aucun module sélectionné
              </td>
            </tr>
          )}
          {modulesRows.map(row)}

          {totals.remiseMensAmt > 0 && (
            <tr>
              <td className="px-4 py-2.5 text-sm text-emerald-700 font-medium">
                Remise abonnement ({state.rMensPct ? state.rMensPct + "%" : "montant"})
              </td>
              <td />
              <td />
              <td className="px-4 py-2.5 text-xs text-right nums text-emerald-600">−{fmtTND(totals.remiseMensAmt, state)}</td>
              <td className="px-4 py-2.5 text-sm text-right nums font-semibold text-emerald-700">−{fmtEUR(totals.remiseMensAmt)}</td>
            </tr>
          )}
          <tr className="bg-slate-50">
            <td className="px-4 py-3 text-sm font-semibold text-slate-900" colSpan={3}>
              Sous-total Abonnement mensuel HT
            </td>
            <td className="px-4 py-3 text-xs text-right nums text-slate-500">{fmtTND(totals.mensNet, state)}</td>
            <td className="px-4 py-3 text-right nums font-bold text-blue-700">
              {fmtEUR(totals.mensNet)}<span className="text-xs text-slate-500 font-normal"> / mois</span>
            </td>
          </tr>

          {/* Formation section */}
          <tr>
            <td colSpan={5} className="px-4 py-2 bg-slate-100/70 text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-700">
              Formation — Prestations uniques
            </td>
          </tr>
          {formationRows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-4 text-center text-sm text-slate-400 italic">
                Aucune formation activée
              </td>
            </tr>
          )}
          {formationRows.map(row)}
        </tbody>

        {/* Totals tree */}
        <tfoot className="bg-slate-50">
          <tr>
            <td colSpan={5} className="px-4 py-4">
              <TotalsTree state={state} totals={totals} installation={installation} />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function TotalsTree({ state, totals, installation }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5" data-testid="totals-tree">
      <div className="font-display text-sm font-semibold text-slate-900 mb-3 tracking-tight">
        TOTAL SERVICES & INSTALLATION
      </div>
      <ul className="text-sm space-y-1.5 text-slate-700 font-mono nums">
        <li className="flex items-center gap-2">
          <span className="text-slate-400">├──</span>
          <span className="flex-1">Installation</span>
          <span className="text-slate-500 text-xs">Forfait :</span>
          <span className="font-semibold text-slate-900">{fmtEUR(installation?.net || 0)}</span>
          <span className="text-slate-400 text-xs">({fmtTND(installation?.net || 0, state)})</span>
        </li>
        <li>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">└──</span>
            <span className="flex-1">Formation</span>
            <span className="font-semibold text-slate-900">{fmtEUR(totals.formationTotal)}</span>
            <span className="text-slate-400 text-xs">({fmtTND(totals.formationTotal, state)})</span>
          </div>
          <ul className="ml-6 mt-1 space-y-1">
            {totals.formBO?.visible && (
              <li className="flex items-center gap-2">
                <span className="text-slate-400">├──</span>
                <span className="flex-1 text-slate-600">Back Office</span>
                <span className="font-semibold text-slate-900">{fmtEUR(totals.formBONet)}</span>
                <span className="text-slate-400 text-xs">({fmtTND(totals.formBONet, state)})</span>
              </li>
            )}
            {totals.formPOS?.visible && (
              <li className="flex items-center gap-2">
                <span className="text-slate-400">└──</span>
                <span className="flex-1 text-slate-600">Front Office</span>
                <span className="font-semibold text-slate-900">{fmtEUR(totals.formPOSNet)}</span>
                <span className="text-slate-400 text-xs">({fmtTND(totals.formPOSNet, state)})</span>
              </li>
            )}
          </ul>
        </li>
      </ul>

      <div className="h-px bg-slate-200 my-4" />

      <div className="flex items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-4 text-white">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-100">Total Général HT</div>
          <div className="text-xs text-blue-100 mt-0.5">Abonnement + Services & Installation</div>
        </div>
        <div className="text-right">
          <div className="font-display text-2xl font-bold nums">{fmtEUR(totals.grandNet)}</div>
          <div className="text-xs text-blue-100 nums mt-0.5">≈ {fmtTND(totals.grandNet, state)}</div>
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
    <div className={`rounded-lg border p-3 ${accent ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-white"}`}>
      <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500">{k}</div>
      <div className={`font-display font-semibold nums mt-1 ${accent ? "text-blue-700" : "text-slate-900"}`}>{v}</div>
    </div>
  );
}
