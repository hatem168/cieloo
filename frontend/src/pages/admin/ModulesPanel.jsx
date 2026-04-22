import React from "react";
import { useApp } from "@/context/AppContext";
import { MODULES_DEF, createPosInstance, fmtEUR } from "@/lib/store";
import {
  Blocks,
  Check,
  Users,
  MonitorSmartphone,
  Tag,
  Plus,
  Trash2,
  Store,
} from "lucide-react";
import {
  PageHeader,
  Card,
  Field,
  Input,
  SaveBar,
  SavedToast,
  useToast,
} from "@/components/common/UI";

export default function ModulesPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const toggleMod = (id) =>
    updateDraft((d) => ({
      ...d,
      modules: {
        ...d.modules,
        [id]: { ...d.modules[id], active: !d.modules[id].active },
      },
    }));

  const setModRemise = (id, field, value) =>
    updateDraft((d) => {
      const current = d.modules[id];
      const patch = { [field]: value };
      // % et montant mutuellement exclusifs : le plus récent prend le pas
      if (field === "remisePct" && value > 0) patch.remiseAmt = 0;
      if (field === "remiseAmt" && value > 0) patch.remisePct = 0;
      return {
        ...d,
        modules: { ...d.modules, [id]: { ...current, ...patch } },
      };
    });

  const setUser = (field, value) =>
    updateDraft((d) => {
      const patch = { [field]: value };
      if (field === "remisePct" && value > 0) patch.remiseAmt = 0;
      if (field === "remiseAmt" && value > 0) patch.remisePct = 0;
      return { ...d, users: { ...d.users, ...patch } };
    });

  const addPos = () =>
    updateDraft((d) => ({
      ...d,
      posInstances: [...d.posInstances, createPosInstance("", 1)],
    }));

  const removePos = (id) =>
    updateDraft((d) => ({
      ...d,
      posInstances: d.posInstances.filter((p) => p.id !== id),
    }));

  const setPos = (id, field, value) =>
    updateDraft((d) => ({
      ...d,
      posInstances: d.posInstances.map((p) => {
        if (p.id !== id) return p;
        const patch = { [field]: value };
        if (field === "remisePct" && value > 0) patch.remiseAmt = 0;
        if (field === "remiseAmt" && value > 0) patch.remisePct = 0;
        return { ...p, ...patch };
      }),
    }));

  return (
    <div>
      <PageHeader
        icon={Blocks}
        title="Modules & Configuration"
        subtitle="Activez les modules, ajoutez des instances POS (enseignes), et appliquez des remises par ligne"
      />

      {/* Business modules */}
      <Card title="Modules Essentiels" subtitle="Chaque module inclut son administrateur métier. Remise indépendante par module.">
        <div className="space-y-3">
          {MODULES_DEF.map((m) => {
            const mod = draft.modules[m.id];
            const active = mod?.active;
            const brut = draft.pModule;
            const remise =
              mod.remiseAmt > 0
                ? Math.min(mod.remiseAmt, brut)
                : (brut * (mod.remisePct || 0)) / 100;
            const net = Math.max(0, brut - remise);
            return (
              <div
                key={m.id}
                className={`rounded-xl border transition-all ${
                  active
                    ? "border-blue-300 bg-blue-50/30 shadow-sm"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-4 p-4">
                  <button
                    onClick={() => toggleMod(m.id)}
                    data-testid={`mod-toggle-${m.id}`}
                    className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 bg-white hover:border-blue-400"
                    }`}
                  >
                    {active && <Check size={14} strokeWidth={3} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-semibold text-slate-900 text-sm">
                      {m.name}
                    </div>
                    <div className="text-xs text-slate-500">{m.desc}</div>
                  </div>
                  <div className="text-xs font-semibold text-blue-700 nums">
                    {draft.pModule} € / mois
                  </div>
                </div>
                {active && (
                  <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-slate-100 pt-3">
                    <RemisePctInput
                      testid={`mod-remise-pct-${m.id}`}
                      value={mod.remisePct}
                      onChange={(v) => setModRemise(m.id, "remisePct", v)}
                    />
                    <RemiseAmtInput
                      testid={`mod-remise-amt-${m.id}`}
                      value={mod.remiseAmt}
                      onChange={(v) => setModRemise(m.id, "remiseAmt", v)}
                    />
                    <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
                      <span className="text-slate-500">Net / mois</span>
                      <span className="font-display font-semibold text-slate-900 nums">
                        {fmtEUR(net)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Users */}
      <div className="mt-6">
        <Card
          title="Utilisateurs supplémentaires"
          subtitle="Hors administrateurs inclus dans chaque module"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Field label="Nombre" hint="0 = admins inclus seulement">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-400 shrink-0" />
                <Input
                  type="number"
                  min={0}
                  value={draft.users.count}
                  data-testid="mod-users-count-input"
                  onChange={(e) => setUser("count", Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>
            </Field>
            <RemisePctInput
              testid="users-remise-pct"
              value={draft.users.remisePct}
              onChange={(v) => setUser("remisePct", v)}
            />
            <RemiseAmtInput
              testid="users-remise-amt"
              value={draft.users.remiseAmt}
              onChange={(v) => setUser("remiseAmt", v)}
            />
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs flex flex-col justify-center">
              <span className="text-slate-500">
                {draft.users.count} × {draft.pUser} € = {fmtEUR(draft.users.count * draft.pUser)}
              </span>
              <span className="font-display font-semibold text-slate-900 nums">
                Net : {fmtEUR(
                  Math.max(
                    0,
                    draft.users.count * draft.pUser -
                      (draft.users.remiseAmt > 0
                        ? Math.min(draft.users.remiseAmt, draft.users.count * draft.pUser)
                        : ((draft.users.count * draft.pUser) *
                            (draft.users.remisePct || 0)) /
                          100)
                  )
                )}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* POS Instances */}
      <div className="mt-6">
        <Card
          title="Instances CielOo POS — Multi-enseignes"
          subtitle="Chaque instance = 1 enseigne avec son back-office POS et ses caisses"
          actions={
            <button
              onClick={addPos}
              data-testid="pos-add-btn"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Plus size={14} /> Ajouter une enseigne
            </button>
          }
        >
          {draft.posInstances.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-8 text-center text-sm text-slate-500">
              Aucune instance POS. Cliquez sur <strong>« Ajouter une enseigne »</strong> pour inclure le module CielOo POS.
            </div>
          ) : (
            <div className="space-y-3">
              {draft.posInstances.map((pos, idx) => {
                const brut = draft.pCaisse1 + Math.max(0, (pos.caisses || 1) - 1) * draft.pCaisseN;
                const remise =
                  pos.remiseAmt > 0
                    ? Math.min(pos.remiseAmt, brut)
                    : (brut * (pos.remisePct || 0)) / 100;
                const net = Math.max(0, brut - remise);
                return (
                  <div
                    key={pos.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                    data-testid={`pos-instance-${idx}`}
                  >
                    <div className="flex items-center gap-3 px-4 py-3 bg-blue-50/40 border-b border-slate-100">
                      <Store size={16} className="text-blue-600" />
                      <span className="font-display font-semibold text-slate-900 text-sm">
                        Enseigne POS #{idx + 1}
                      </span>
                      <span className="ml-auto text-xs font-semibold text-blue-700 nums">
                        Net : {fmtEUR(net)} / mois
                      </span>
                      <button
                        onClick={() => removePos(pos.id)}
                        data-testid={`pos-remove-${idx}`}
                        className="p-1.5 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Field label="Nom de l'enseigne">
                        <Input
                          value={pos.name}
                          data-testid={`pos-name-${idx}`}
                          placeholder="Ex : Carrefour Tunis"
                          onChange={(e) => setPos(pos.id, "name", e.target.value)}
                        />
                      </Field>
                      <Field label="Nombre de caisses" hint={`1ère ${draft.pCaisse1}€ · supp. ${draft.pCaisseN}€`}>
                        <div className="flex items-center gap-2">
                          <MonitorSmartphone size={16} className="text-slate-400 shrink-0" />
                          <Input
                            type="number"
                            min={1}
                            value={pos.caisses}
                            data-testid={`pos-caisses-${idx}`}
                            onChange={(e) =>
                              setPos(pos.id, "caisses", Math.max(1, parseInt(e.target.value) || 1))
                            }
                          />
                        </div>
                      </Field>
                      <RemisePctInput
                        testid={`pos-remise-pct-${idx}`}
                        value={pos.remisePct}
                        onChange={(v) => setPos(pos.id, "remisePct", v)}
                      />
                      <RemiseAmtInput
                        testid={`pos-remise-amt-${idx}`}
                        value={pos.remiseAmt}
                        onChange={(v) => setPos(pos.id, "remiseAmt", v)}
                      />
                    </div>
                    <div className="px-4 pb-4 text-xs text-slate-500 flex items-center justify-between">
                      <span>
                        Brut : {fmtEUR(brut)} · Remise : {fmtEUR(remise)}
                      </span>
                      <span className="font-display font-semibold text-slate-900 nums">
                        = {fmtEUR(net)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
            modules: JSON.parse(JSON.stringify(state.modules)),
            users: JSON.parse(JSON.stringify(state.users)),
            posInstances: JSON.parse(JSON.stringify(state.posInstances)),
          }))
        }
      />
      <SavedToast show={toast.visible} />
    </div>
  );
}

function RemisePctInput({ testid, value, onChange }) {
  return (
    <Field label="Remise %">
      <div className="relative">
        <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600" />
        <Input
          type="number"
          min={0}
          max={100}
          step="0.1"
          value={value || 0}
          data-testid={testid}
          onChange={(e) => onChange(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
          className="pl-9"
        />
      </div>
    </Field>
  );
}

function RemiseAmtInput({ testid, value, onChange }) {
  return (
    <Field label="Remise (€)">
      <div className="relative">
        <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600" />
        <Input
          type="number"
          min={0}
          step="0.01"
          value={value || 0}
          data-testid={testid}
          onChange={(e) => onChange(Math.max(0, parseFloat(e.target.value) || 0))}
          className="pl-9"
        />
      </div>
    </Field>
  );
}
