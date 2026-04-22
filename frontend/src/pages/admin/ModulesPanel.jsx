import React from "react";
import { useApp } from "@/context/AppContext";
import { MODULES_DEF } from "@/lib/store";
import { Blocks, Check, Users, MonitorSmartphone } from "lucide-react";
import { PageHeader, Card, Field, Input, SaveBar, SavedToast, useToast } from "@/components/common/UI";

export default function ModulesPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const toggleMod = (id) =>
    updateDraft((d) => ({ ...d, modules: { ...d.modules, [id]: !d.modules[id] } }));

  return (
    <div>
      <PageHeader icon={Blocks} title="Sélection des Modules" subtitle="Activez les 6 modules essentiels pour cette offre" />

      <Card title="Modules Essentiels" subtitle="Chaque module inclut son administrateur métier.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {MODULES_DEF.map((m) => {
            const active = draft.modules[m.id];
            return (
              <button
                key={m.id}
                onClick={() => toggleMod(m.id)}
                data-testid={`mod-toggle-${m.id}`}
                className={`text-left rounded-xl border p-4 transition-all ${
                  active
                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600 shadow-sm"
                    : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="font-display font-semibold text-slate-900 text-sm">{m.name}</div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      active ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"
                    }`}
                  >
                    {active && <Check size={12} strokeWidth={3} />}
                  </div>
                </div>
                <div className="text-xs text-slate-500 mb-2">{m.desc}</div>
                <div className="text-xs font-semibold text-blue-700">
                  {m.id === "pos" ? `${draft.pCaisse1} € / caisse` : `${draft.pModule} € / mois`}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="mt-6">
        <Card title="Utilisateurs & Caisses" subtitle="Configuration des accès supplémentaires.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field
              label="Utilisateurs supplémentaires"
              hint="0 = administrateurs métier uniquement (inclus dans chaque module)"
            >
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-400" />
                <Input
                  data-testid="mod-users-input"
                  type="number"
                  min={0}
                  value={draft.users}
                  onChange={(e) =>
                    updateDraft({ users: Math.max(0, parseInt(e.target.value) || 0) })
                  }
                />
              </div>
            </Field>
            {draft.modules.pos && (
              <Field label="Nombre de caisses POS" hint="La 1ère caisse est facturée séparément.">
                <div className="flex items-center gap-2">
                  <MonitorSmartphone size={16} className="text-slate-400" />
                  <Input
                    data-testid="mod-caisses-input"
                    type="number"
                    min={1}
                    value={draft.caisses}
                    onChange={(e) =>
                      updateDraft({ caisses: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                  />
                </div>
              </Field>
            )}
          </div>
        </Card>
      </div>

      <SaveBar
        testid="save-modules"
        onSave={() => {
          commitDraft();
          toast.show();
        }}
        onCancel={() =>
          updateDraft((d) => ({
            ...d,
            modules: { ...state.modules },
            users: state.users,
            caisses: state.caisses,
          }))
        }
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}
