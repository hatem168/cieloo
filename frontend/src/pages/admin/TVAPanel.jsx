import React from "react";
import { useApp } from "@/context/AppContext";
import { Percent } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";
import { fmtEUR } from "@/lib/store";

export default function TVAPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const tva = Number(draft.tva) || 0;
  const tvaAmt = (100 * tva) / 100;
  const ttc = 100 + tvaAmt;

  return (
    <div>
      <PageHeader icon={Percent} title="TVA & Taxes" subtitle="Taux applicable à cette offre (affiché HT / TVA / TTC)" />
      <Card title="Taux de TVA">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Taux TVA (%)">
            <Input
              type="number"
              min={0}
              max={100}
              value={draft.tva}
              data-testid="tva-rate-input"
              onChange={(e) => updateDraft({ tva: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-blue-700 mb-2">Simulation sur 100 € HT</div>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex-1">
                <div className="text-slate-500 text-xs">HT</div>
                <div className="font-display font-semibold text-slate-900 text-lg nums">{fmtEUR(100)}</div>
              </div>
              <div className="flex-1">
                <div className="text-slate-500 text-xs">TVA</div>
                <div className="font-display font-semibold text-slate-900 text-lg nums">{fmtEUR(tvaAmt)}</div>
              </div>
              <div className="flex-1">
                <div className="text-slate-500 text-xs">TTC</div>
                <div className="font-display font-semibold text-blue-700 text-lg nums">{fmtEUR(ttc)}</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <SaveBar
        testid="save-tva"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() => updateDraft({ tva: state.tva })}
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
