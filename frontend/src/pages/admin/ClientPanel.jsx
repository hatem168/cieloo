import React from "react";
import { useApp } from "@/context/AppContext";
import { Building2 } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";

export default function ClientPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const set = (k, v) =>
    updateDraft((d) => ({ ...d, client: { ...d.client, [k]: v } }));

  return (
    <div>
      <PageHeader icon={Building2} title="Fiche Client" subtitle="Informations de la société prospect" />
      <Card title="Informations Société" subtitle="Identifiez le client à qui s'adresse ce devis.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Raison sociale">
            <Input
              data-testid="client-raison-input"
              value={draft.client.raison}
              onChange={(e) => set("raison", e.target.value)}
              placeholder="SARL Mon Entreprise"
            />
          </Field>
          <Field label="Nom de l'enseigne">
            <Input
              data-testid="client-enseigne-input"
              value={draft.client.enseigne}
              onChange={(e) => set("enseigne", e.target.value)}
              placeholder="Mon Enseigne"
            />
          </Field>
          <Field label="Adresse complète" full>
            <Input
              data-testid="client-adresse-input"
              value={draft.client.adresse}
              onChange={(e) => set("adresse", e.target.value)}
              placeholder="12 Rue du Commerce, 1000 Tunis, Tunisie"
            />
          </Field>
          <Field label="Téléphone">
            <Input
              data-testid="client-tel-input"
              value={draft.client.tel}
              onChange={(e) => set("tel", e.target.value)}
              placeholder="+216 71 000 000"
            />
          </Field>
          <Field label="Email contact">
            <Input
              data-testid="client-email-input"
              value={draft.client.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="contact@entreprise.com"
            />
          </Field>
        </div>
      </Card>

      <SaveBar
        testid="save-client"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() =>
          updateDraft((d) => ({ ...d, client: { ...state.client } }))
        }
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
