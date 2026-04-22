import React from "react";
import { useApp } from "@/context/AppContext";
import { Coins } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";

export default function DevisesPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const c = draft.currency;
  const set = (k, v) =>
    updateDraft((d) => ({ ...d, currency: { ...d.currency, [k]: v } }));

  return (
    <div>
      <PageHeader icon={Coins} title="Devises & Conversion" subtitle="Conversion automatique EUR → devise secondaire (par défaut TND)" />

      <Card title="Devise secondaire" subtitle="Un taux de conversion unique est appliqué à tout le devis.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Nom de la devise">
            <Input
              value={c.name}
              data-testid="dev-name-input"
              onChange={(e) => set("name", e.target.value)}
              placeholder="Dinar Tunisien"
            />
          </Field>
          <Field label="Code ISO">
            <Input
              value={c.code}
              data-testid="dev-code-input"
              onChange={(e) => set("code", e.target.value.toUpperCase().slice(0, 5))}
              placeholder="TND"
            />
          </Field>
          <Field label="Symbole affiché">
            <Input
              value={c.sym}
              data-testid="dev-sym-input"
              onChange={(e) => set("sym", e.target.value.slice(0, 5))}
              placeholder="TND"
            />
          </Field>
          <Field label="Taux de conversion (1 € = ?)">
            <Input
              type="number"
              step="0.001"
              value={c.taux}
              data-testid="dev-taux-input"
              onChange={(e) => set("taux", parseFloat(e.target.value) || 0)}
              placeholder="3.4"
            />
          </Field>
        </div>

        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 mt-6">
          <div className="text-xs font-semibold uppercase tracking-wide text-blue-700 mb-2">Simulation</div>
          <div className="flex items-center gap-6 text-sm flex-wrap">
            <div>
              <div className="text-slate-500 text-xs">100 €</div>
              <div className="font-display font-semibold text-slate-900 nums">=</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">{c.sym || "TND"}</div>
              <div className="font-display font-semibold text-blue-700 nums">
                {(100 * (c.taux || 0)).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} {c.sym}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <SaveBar
        testid="save-devises"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() => updateDraft((d) => ({ ...d, currency: { ...state.currency } }))}
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
