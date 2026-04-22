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
  Euro,
  Lock,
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

  const setModField = (id, field, value) =>
    updateDraft((d) => {
      const current = d.modules[id];
      const patch = { [field]: value };
      if (field === "remisePct" && value > 0) patch.remiseAmt = 0;
      if (field === "remiseAmt" && value > 0) patch.remisePct = 0;
      return { ...d, modules: { ...d.modules, [id]: { ...current, ...patch } } };
    });

  const addPos = () =>
    updateDraft((d) => ({
      ...d,
      posInstances: [...d.posInstances, createPosInstance("", 0)],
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
        subtitle="Prix ajustable par module · 1 utilisateur inclus · utilisateurs supplémentaires facturés par module"
      />

      <Card
        title="Modules Essentiels"
        subtitle={`Chaque module = 1 admin Back-office inclus + (n) utilisateurs supp. à ${draft.pUser} €/u./mois`}
      >
        <div className="space-y-3">
          {MODULES_DEF.map((m) => {
            const mod = draft.modules[m.id];
            const active = mod?.active;
            const price = mod.price ?? draft.pModule;
            const remise =
              mod.remiseAmt > 0
                ? Math.min(mod.remiseAmt, price)
                : (price * (mod.remisePct || 0)) / 100;
            const modNet = Math.max(0, price - remise);
            const extraUsers = Math.max(0, mod.extraUsers || 0);
            const usersBrut = extraUsers * draft.pUser;
            const totalLine = modNet + usersBrut;
            return (
              <div
                key={m.id}
                className={`rounded-xl border transition-all ${
                  active ? "border-blue-300 bg-blue-50/30 shadow-sm" : "border-slate-200 bg-white"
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
                  {active && (
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wide text-slate-400">Total</div>
                      <div className="font-display font-semibold text-blue-700 nums">
                        {fmtEUR(totalLine)} / mois
                      </div>
                    </div>
                  )}
                </div>

                {active && (
                  <div className="px-4 pb-4 pt-3 border-t border-slate-100 space-y-4">
                    {/* Ligne 1 : Prix + Remise + Net module */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <Field label="Prix forcé (€ / mois)" hint={`Défaut : ${draft.pModule} €`}>
                        <div className="relative">
                          <Euro
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            value={price}
                            data-testid={`mod-price-${m.id}`}
                            onChange={(e) =>
                              setModField(m.id, "price", parseFloat(e.target.value) || 0)
                            }
                            className="pl-9"
                          />
                        </div>
                      </Field>
                      <RemisePctInput
                        testid={`mod-remise-pct-${m.id}`}
                        value={mod.remisePct}
                        onChange={(v) => setModField(m.id, "remisePct", v)}
                      />
                      <RemiseAmtInput
                        testid={`mod-remise-amt-${m.id}`}
                        value={mod.remiseAmt}
                        onChange={(v) => setModField(m.id, "remiseAmt", v)}
                      />
                      <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
                        <span className="text-slate-500">Net module</span>
                        <span className="font-display font-semibold text-slate-900 nums">
                          {fmtEUR(modNet)}
                        </span>
                      </div>
                    </div>

                    {/* Ligne 2 : Users inclus + extra */}
                    <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3">
                      <div className="flex items-center gap-2 mb-3">
                        <Check size={14} className="text-emerald-700" strokeWidth={3} />
                        <span className="text-xs font-semibold text-emerald-800">
                          1 utilisateur Back-office inclus dans ce module
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <Field
                          label="Utilisateurs supplémentaires"
                          hint={`× ${draft.pUser} € / utilisateur / mois`}
                        >
                          <div className="relative">
                            <Users
                              size={14}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <Input
                              type="number"
                              min={0}
                              value={extraUsers}
                              data-testid={`mod-extra-users-${m.id}`}
                              onChange={(e) =>
                                setModField(
                                  m.id,
                                  "extraUsers",
                                  Math.max(0, parseInt(e.target.value) || 0)
                                )
                              }
                              className="pl-9"
                            />
                          </div>
                        </Field>
                        <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
                          <span className="text-slate-500">
                            {extraUsers} × {draft.pUser} €
                          </span>
                          <span className="font-display font-semibold text-slate-900 nums">
                            {fmtEUR(usersBrut)} / mois
                          </span>
                        </div>
                        <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
                          <span className="text-slate-500">Ligne totale</span>
                          <span className="font-display font-semibold text-blue-700 nums">
                            {fmtEUR(totalLine)} / mois
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* POS Instances */}
      <div className="mt-6">
        <Card
          title="Instances CielOo POS — Multi-enseignes"
          subtitle="1 Administrateur + 1 Caisse Principale (inclus) + (n) Caisses supplémentaires"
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
              Aucune instance POS. Cliquez sur <strong>« Ajouter une enseigne »</strong>.
            </div>
          ) : (
            <div className="space-y-3">
              {draft.posInstances.map((pos, idx) => {
                const mainBrut = draft.pCaisse1;
                const extraBrut = Math.max(0, pos.caissesSup || 0) * draft.pCaisseN;
                const brut = mainBrut + extraBrut;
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

                    <div className="p-4 space-y-4">
                      <Field label="Nom de l'enseigne">
                        <Input
                          value={pos.name}
                          data-testid={`pos-name-${idx}`}
                          placeholder="Ex : Carrefour Tunis"
                          onChange={(e) => setPos(pos.id, "name", e.target.value)}
                        />
                      </Field>

                      {/* Caisse principale verrouillée */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-lg bg-slate-50 border border-slate-200 p-3 items-end">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                            <Lock size={11} /> Caisse Principale
                          </label>
                          <div className="flex items-center gap-2">
                            <Input
                              value="1"
                              readOnly
                              disabled
                              data-testid={`pos-caisse-principale-${idx}`}
                              className="bg-slate-100 cursor-not-allowed"
                            />
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Qté verrouillée · {draft.pCaisse1} € / mois
                          </p>
                        </div>
                        <Field
                          label="Caisses supplémentaires"
                          hint={`× ${draft.pCaisseN} € / caisse / mois`}
                        >
                          <div className="relative">
                            <MonitorSmartphone
                              size={14}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <Input
                              type="number"
                              min={0}
                              value={pos.caissesSup || 0}
                              data-testid={`pos-caisses-sup-${idx}`}
                              onChange={(e) =>
                                setPos(
                                  pos.id,
                                  "caissesSup",
                                  Math.max(0, parseInt(e.target.value) || 0)
                                )
                              }
                              className="pl-9"
                            />
                          </div>
                        </Field>
                        <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
                          <span className="text-slate-500">Total caisses</span>
                          <span className="font-display font-semibold text-slate-900 nums">
                            {1 + (pos.caissesSup || 0)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs flex items-center gap-2 text-emerald-800">
                          <Check size={14} strokeWidth={3} className="shrink-0" />
                          <span>1 administrateur POS inclus</span>
                        </div>
                      </div>

                      <div className="text-xs text-slate-500 flex items-center justify-between">
                        <span>
                          Brut : {fmtEUR(brut)} · Remise : {fmtEUR(remise)}
                        </span>
                        <span className="font-display font-semibold text-slate-900 nums">
                          = {fmtEUR(net)}
                        </span>
                      </div>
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
