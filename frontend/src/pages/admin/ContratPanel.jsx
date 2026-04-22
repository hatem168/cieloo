import React, { useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { FileText } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";
import { autoNumero, todayISO } from "@/lib/store";

export default function ContratPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  // Auto-fill numero/date if blank on first load
  useEffect(() => {
    if (!draft.contrat.numero || !draft.contrat.date) {
      updateDraft((d) => ({
        ...d,
        contrat: {
          ...d.contrat,
          numero: d.contrat.numero || autoNumero(),
          date: d.contrat.date || todayISO(),
        },
      }));
    }
    // eslint-disable-next-line
  }, []);

  const set = (k, v) => updateDraft((d) => ({ ...d, contrat: { ...d.contrat, [k]: v } }));

  return (
    <div>
      <PageHeader icon={FileText} title="Contrat & Offre" subtitle="Métadonnées de la proposition commerciale" />
      <Card title="Détails du Contrat">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Nom du contrat" full>
            <Input
              data-testid="contrat-nom-input"
              value={draft.contrat.nom}
              onChange={(e) => set("nom", e.target.value)}
              placeholder="Offre CielOo Négoce + POS — Janvier 2026"
            />
          </Field>
          <Field label="Numéro d'offre">
            <Input
              data-testid="contrat-numero-input"
              value={draft.contrat.numero}
              onChange={(e) => set("numero", e.target.value)}
            />
          </Field>
          <Field label="Date de l'offre">
            <Input
              data-testid="contrat-date-input"
              type="date"
              value={draft.contrat.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </Field>
          <Field label="Validité (jours)" hint="Durée de validité de l'offre à compter de la date d'émission">
            <Input
              data-testid="contrat-validite-input"
              type="number"
              min={1}
              value={draft.contrat.validite}
              onChange={(e) => set("validite", parseInt(e.target.value) || 30)}
            />
          </Field>
          <Field label="Observations (visibles sur le Pro Forma)" hint="Texte libre ajouté au bas de l'offre" full>
            <textarea
              data-testid="contrat-observations-input"
              value={draft.contrat.observations || ""}
              onChange={(e) => set("observations", e.target.value)}
              placeholder="Ex : Offre valable sous réserve de la signature avant le ..., modalités de paiement spécifiques, remarques complémentaires..."
              rows={5}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-y"
            />
          </Field>
        </div>
      </Card>

      <SaveBar
        testid="save-contrat"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() => updateDraft((d) => ({ ...d, contrat: { ...state.contrat } }))}
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
