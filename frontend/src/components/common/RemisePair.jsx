import React from "react";
import { Tag } from "lucide-react";
import { pctFromAmt, amtFromPct } from "@/lib/store";

/**
 * Input bidirectionnel %/€ pour les remises.
 * - Si user saisit % → on écrit {remisePct: v, remiseAmt: 0}
 * - Si user saisit € → on écrit {remisePct: 0, remiseAmt: v}
 * - Chaque champ affiche la valeur stockée OU la valeur calculée depuis l'autre
 */
export default function RemisePair({
  brut,
  pct = 0,
  amt = 0,
  onChange,
  testidPct,
  testidAmt,
  compact = false,
}) {
  const effPct = pct > 0 ? pct : pctFromAmt(amt, brut);
  const effAmt = amt > 0 ? amt : amtFromPct(pct, brut);

  const fmt = (v) => {
    if (!v) return 0;
    return Math.round(v * 100) / 100;
  };

  return (
    <div className={`grid grid-cols-2 gap-2 ${compact ? "" : ""}`}>
      <label className="block">
        <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 mb-1">
          <Tag size={11} className="text-emerald-600" /> Remise %
        </span>
        <input
          type="number"
          min={0}
          max={100}
          step="0.1"
          value={fmt(effPct) || ""}
          placeholder="0"
          data-testid={testidPct}
          onChange={(e) => {
            const v = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
            onChange({ pct: v, amt: 0 });
          }}
          className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 placeholder-slate-300 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 nums"
        />
      </label>
      <label className="block">
        <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 mb-1">
          <Tag size={11} className="text-emerald-600" /> Remise €
        </span>
        <input
          type="number"
          min={0}
          step="0.01"
          value={fmt(effAmt) || ""}
          placeholder="0"
          data-testid={testidAmt}
          onChange={(e) => {
            const v = Math.max(0, parseFloat(e.target.value) || 0);
            onChange({ pct: 0, amt: v });
          }}
          className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 placeholder-slate-300 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 nums"
        />
      </label>
    </div>
  );
}
