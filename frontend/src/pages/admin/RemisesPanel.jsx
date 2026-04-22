import React from "react";
import { useApp } from "@/context/AppContext";
import { Tag } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";
import { fmtEUR, computeTotals } from "@/lib/store";

export default function RemisesPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();
  const t = computeTotals(draft);

  return (
    <div>
      <PageHeader icon={Tag} title="Remises Commerciales" subtitle="Remise globale sur l'abonnement mensuel. Remises par ligne Service & Formation dans le panneau Tarifs." />

      <Card title="Remise sur Abonnement Mensuel">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Remise (%)" hint="S'applique sur le total mensuel brut">
            <Input
              type="number"
              min={0}
              max={100}
              value={draft.rMensPct}
              data-testid="remise-pct-input"
              onChange={(e) =>
                updateDraft({
                  rMensPct: parseFloat(e.target.value) || 0,
                  rMensAmt: 0,
                })
              }
            />
          </Field>
          <Field label="Remise (€ — montant fixe)" hint="Prioritaire sur la remise en % si > 0">
            <Input
              type="number"
              min={0}
              value={draft.rMensAmt}
              data-testid="remise-amt-input"
              onChange={(e) =>
                updateDraft({
                  rMensAmt: parseFloat(e.target.value) || 0,
                  rMensPct: 0,
                })
              }
            />
          </Field>
        </div>

        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 mt-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-2">Simulation</div>
          <div className="flex items-center gap-6 text-sm flex-wrap">
            <div>
              <div className="text-slate-500 text-xs">Total brut / mois</div>
              <div className="font-display font-semibold text-slate-900 nums">{fmtEUR(t.subtotalAfterLineRemises)}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">Remise</div>
              <div className="font-display font-semibold text-emerald-700 nums">−{fmtEUR(t.globalRemise)}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">Net / mois</div>
              <div className="font-display font-semibold text-blue-700 nums">{fmtEUR(t.mensNet)}</div>
            </div>
          </div>
        </div>
      </Card>

      <SaveBar
        testid="save-remises"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() =>
          updateDraft({ rMensPct: state.rMensPct, rMensAmt: state.rMensAmt })
        }
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
