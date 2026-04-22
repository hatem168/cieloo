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

      <div className="mt-6">
        <Card
          title="Affichage du Pro Forma"
          subtitle="Choisissez le mode d'affichage des montants sur l'offre imprimée"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateDraft({ displayMode: "multi" })}
              data-testid="display-mode-multi"
              className={`text-left rounded-xl border-2 p-5 transition-all ${
                draft.displayMode === "multi"
                  ? "border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-display font-semibold text-slate-900 text-sm">
                    Multi-devise
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">EUR + équivalent {c.sym}</div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    draft.displayMode === "multi"
                      ? "border-blue-600 bg-blue-600"
                      : "border-slate-300"
                  }`}
                >
                  {draft.displayMode === "multi" && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>
              <div className="text-xs text-slate-600 nums mt-2">
                Exemple : 100 € (340 {c.sym})
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateDraft({ displayMode: "mono" })}
              data-testid="display-mode-mono"
              className={`text-left rounded-xl border-2 p-5 transition-all ${
                draft.displayMode === "mono"
                  ? "border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-display font-semibold text-slate-900 text-sm">
                    Mono-devise
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">EUR uniquement</div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    draft.displayMode === "mono"
                      ? "border-blue-600 bg-blue-600"
                      : "border-slate-300"
                  }`}
                >
                  {draft.displayMode === "mono" && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>
              <div className="text-xs text-slate-600 nums mt-2">Exemple : 100 €</div>
            </button>
          </div>
        </Card>
      </div>

      <SaveBar
        testid="save-devises"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() =>
          updateDraft((d) => ({
            ...d,
            currency: { ...state.currency },
            displayMode: state.displayMode,
          }))
        }
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
