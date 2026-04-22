import React from "react";
import { useApp } from "@/context/AppContext";
import { CreditCard, GraduationCap, Server } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";

export default function TarifsPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const setSf = (i, field, val) =>
    updateDraft((d) => {
      const sf = d.sf.map((l, idx) => (idx === i ? { ...l, [field]: val } : l));
      return { ...d, sf };
    });

  return (
    <div>
      <PageHeader icon={CreditCard} title="Grille Tarifaire" subtitle="Tarifs de base — en Euro (€). Mis à jour en temps réel." />

      <Card title="Abonnement mensuel — Tarifs par défaut">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Prix par module" hint="€ / mois">
            <Input
              type="number"
              min={0}
              value={draft.pModule}
              data-testid="price-module-input"
              onChange={(e) => updateDraft({ pModule: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Prix par utilisateur supplémentaire" hint="€ / mois">
            <Input
              type="number"
              min={0}
              value={draft.pUser}
              data-testid="price-user-input"
              onChange={(e) => updateDraft({ pUser: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="1ère caisse POS" hint="€ / mois">
            <Input
              type="number"
              min={0}
              value={draft.pCaisse1}
              data-testid="price-caisse1-input"
              onChange={(e) => updateDraft({ pCaisse1: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Caisses POS supplémentaires" hint="€ / mois / caisse additionnelle">
            <Input
              type="number"
              min={0}
              value={draft.pCaisseN}
              data-testid="price-caissen-input"
              onChange={(e) => updateDraft({ pCaisseN: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Module POS Back-Office" hint="€ / mois / enseigne (Administrateur magasins)">
            <Input
              type="number"
              min={0}
              value={draft.pPosBackOffice}
              data-testid="price-pos-backoffice-input"
              onChange={(e) => updateDraft({ pPosBackOffice: parseFloat(e.target.value) || 0 })}
            />
          </Field>
        </div>
      </Card>

      <div className="mt-6">
        <Card
          title="Service & Installation — Forfait"
          subtitle="Frais uniques facturés à la mise en service."
        >
          {draft.sf
            .filter((l) => !l.isFormation)
            .map((l) => {
              const i = draft.sf.findIndex((x) => x.id === l.id);
              return (
                <div key={l.id} className="rounded-xl border border-slate-200 bg-slate-50/40 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Server size={16} className="text-blue-600" />
                    <div className="font-display font-semibold text-slate-900 text-sm">{l.titre}</div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label="Active">
                      <select
                        value={l.active ? "1" : "0"}
                        onChange={(e) => setSf(i, "active", e.target.value === "1")}
                        data-testid={`sf-active-${l.id}`}
                        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                      >
                        <option value="1">Oui</option>
                        <option value="0">Non</option>
                      </select>
                    </Field>
                    <Field label="Prix forfait (€ HT)">
                      <Input
                        type="number"
                        min={0}
                        value={l.prix}
                        data-testid={`sf-prix-${l.id}`}
                        onChange={(e) => setSf(i, "prix", parseFloat(e.target.value) || 0)}
                      />
                    </Field>
                    <Field label="Remise (%)">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={l.remisePct}
                        data-testid={`sf-remise-pct-${l.id}`}
                        onChange={(e) =>
                          setSf(i, "remisePct", Math.max(0, parseFloat(e.target.value) || 0))
                        }
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
        </Card>
      </div>

      <div className="mt-6">
        <Card
          title="Formations — Prix ½ journée"
          subtitle="Le tarif est multiplié par la quantité (½ journées) paramétrée."
        >
          <div className="space-y-4">
            {draft.sf
              .filter((l) => l.isFormation)
              .map((l) => {
                const i = draft.sf.findIndex((x) => x.id === l.id);
                return (
                  <div key={l.id} className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <GraduationCap size={16} className="text-blue-600" />
                      <div className="font-display font-semibold text-slate-900 text-sm">{l.titre}</div>
                      {l.requiresPOS && (
                        <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                          affichée si POS
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Field label="Active">
                        <select
                          value={l.active ? "1" : "0"}
                          onChange={(e) => setSf(i, "active", e.target.value === "1")}
                          data-testid={`sf-active-${l.id}`}
                          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                        >
                          <option value="1">Oui</option>
                          <option value="0">Non</option>
                        </select>
                      </Field>
                      <Field label="PU ½ journée (€)">
                        <Input
                          type="number"
                          min={0}
                          value={l.prix}
                          data-testid={`sf-prix-${l.id}`}
                          onChange={(e) => setSf(i, "prix", parseFloat(e.target.value) || 0)}
                        />
                      </Field>
                      <Field label="Quantité (½ journées)">
                        <Input
                          type="number"
                          min={1}
                          value={l.qty}
                          data-testid={`sf-qty-${l.id}`}
                          onChange={(e) => setSf(i, "qty", Math.max(1, parseInt(e.target.value) || 1))}
                        />
                      </Field>
                      <Field label="Remise (%)">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={l.remisePct}
                          data-testid={`sf-remise-pct-${l.id}`}
                          onChange={(e) =>
                            setSf(i, "remisePct", Math.max(0, parseFloat(e.target.value) || 0))
                          }
                        />
                      </Field>
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      </div>

      <SaveBar
        testid="save-tarifs"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() =>
          updateDraft((d) => ({
            ...d,
            pModule: state.pModule,
            pUser: state.pUser,
            pPosBackOffice: state.pPosBackOffice,
            pCaisse1: state.pCaisse1,
            pCaisseN: state.pCaisseN,
            sf: JSON.parse(JSON.stringify(state.sf)),
          }))
        }
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
