import React from "react";
import { useApp } from "@/context/AppContext";
import { MODULES_DEF, createPosInstance, fmtEUR, computeRemise } from "@/lib/store";
import {
  Blocks,
  Check,
  Users,
  MonitorSmartphone,
  Plus,
  Trash2,
  Store,
  Euro,
  Lock,
} from "lucide-react";
import {
  PageHeader,
  Card,
  SaveBar,
  SavedToast,
  useToast,
} from "@/components/common/UI";
import RemisePair from "@/components/common/RemisePair";

export default function ModulesPanel() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const toast = useToast();

  const toggleMod = (id) =>
    updateDraft((d) => ({
      ...d,
      modules: { ...d.modules, [id]: { ...d.modules[id], active: !d.modules[id].active } },
    }));

  const patchMod = (id, patch) =>
    updateDraft((d) => ({
      ...d,
      modules: { ...d.modules, [id]: { ...d.modules[id], ...patch } },
    }));

  const addPos = () =>
    updateDraft((d) => ({
      ...d,
      posInstances: [
        ...d.posInstances,
        createPosInstance("", 0, d.pPosBackOffice, d.pCaisse1, d.pCaisseN),
      ],
    }));
  const removePos = (id) =>
    updateDraft((d) => ({ ...d, posInstances: d.posInstances.filter((p) => p.id !== id) }));
  const patchPos = (id, patch) =>
    updateDraft((d) => ({
      ...d,
      posInstances: d.posInstances.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));

  return (
    <div>
      <PageHeader
        icon={Blocks}
        title="Modules & Configuration"
        subtitle="Prix & remise par ligne (module + users supp) — bidirectionnels %/€"
      />

      <Card title="Modules Essentiels" subtitle="1 utilisateur Back-office inclus par module · users supp facturés par module">
        <div className="space-y-3">
          {MODULES_DEF.map((m) => {
            const mod = draft.modules[m.id];
            const active = mod?.active;
            const price = mod.price ?? draft.pModule;
            const modRem = computeRemise(price, mod.remisePct, mod.remiseAmt);
            const modNet = Math.max(0, price - modRem);
            const extra = Math.max(0, mod.extraUsers || 0);
            const userPrice = mod.userPrice ?? draft.pUser;
            const uBrut = extra * userPrice;
            const uRem = computeRemise(uBrut, mod.userRemisePct, mod.userRemiseAmt);
            const uNet = Math.max(0, uBrut - uRem);
            const total = modNet + uNet;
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
                    <div className="font-display font-semibold text-slate-900 text-sm">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.desc}</div>
                  </div>
                  {active && (
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wide text-slate-400">Total ligne</div>
                      <div className="font-display font-semibold text-blue-700 nums">
                        {fmtEUR(total)} / mois
                      </div>
                    </div>
                  )}
                </div>

                {active && (
                  <div className="px-4 pb-4 pt-3 border-t border-slate-100 space-y-4">
                    {/* LIGNE 1 — MODULE */}
                    <LineCard
                      label="Ligne Module"
                      badge="1 utilisateur Back-office inclus"
                      badgeTone="emerald"
                    >
                      <LineGrid>
                        <PriceField
                          label="PU forcé (€ / mois)"
                          defaultLabel={`Défaut : ${draft.pModule} €`}
                          value={price}
                          testid={`mod-price-${m.id}`}
                          onChange={(v) => patchMod(m.id, { price: v })}
                        />
                        <div className="md:col-span-2">
                          <RemisePair
                            brut={price}
                            pct={mod.remisePct}
                            amt={mod.remiseAmt}
                            testidPct={`mod-remise-pct-${m.id}`}
                            testidAmt={`mod-remise-amt-${m.id}`}
                            onChange={({ pct, amt }) =>
                              patchMod(m.id, { remisePct: pct, remiseAmt: amt })
                            }
                          />
                        </div>
                        <NetBadge label="Net module" value={modNet} />
                      </LineGrid>
                    </LineCard>

                    {/* LIGNE 2 — USERS SUPP */}
                    <LineCard label="Ligne Utilisateurs supplémentaires" tone="slate">
                      <LineGrid>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 uppercase tracking-wide mb-1">
                            <Users size={11} className="inline mr-1" /> Qté supp.
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={extra}
                            data-testid={`mod-extra-users-${m.id}`}
                            onChange={(e) =>
                              patchMod(m.id, {
                                extraUsers: Math.max(0, parseInt(e.target.value) || 0),
                              })
                            }
                            className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none nums"
                          />
                        </div>
                        <PriceField
                          label="PU utilisateur (€)"
                          defaultLabel={`Défaut : ${draft.pUser} €`}
                          value={userPrice}
                          testid={`mod-user-price-${m.id}`}
                          onChange={(v) => patchMod(m.id, { userPrice: v })}
                        />
                        <div>
                          <RemisePair
                            brut={uBrut}
                            pct={mod.userRemisePct}
                            amt={mod.userRemiseAmt}
                            testidPct={`mod-user-remise-pct-${m.id}`}
                            testidAmt={`mod-user-remise-amt-${m.id}`}
                            onChange={({ pct, amt }) =>
                              patchMod(m.id, { userRemisePct: pct, userRemiseAmt: amt })
                            }
                          />
                        </div>
                        <NetBadge label="Net users" value={uNet} hint={`${extra} × ${fmtEUR(userPrice)}`} />
                      </LineGrid>
                    </LineCard>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mt-6">
        <Card
          title="Instances CielOo POS — Multi-enseignes"
          subtitle="Caisse Principale (qty verrouillée = 1) + (n) Caisses supplémentaires · prix & remise par ligne"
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
                const backOfficePrice = pos.backOfficePrice ?? draft.pPosBackOffice;
                const mainPrice = pos.mainPrice ?? draft.pCaisse1;
                const supPrice = pos.supPrice ?? draft.pCaisseN;
                const backOfficeRem = computeRemise(
                  backOfficePrice,
                  pos.backOfficeRemisePct,
                  pos.backOfficeRemiseAmt
                );
                const backOfficeNet = Math.max(0, backOfficePrice - backOfficeRem);
                const mainRem = computeRemise(mainPrice, pos.mainRemisePct, pos.mainRemiseAmt);
                const mainNet = Math.max(0, mainPrice - mainRem);
                const caissesSup = Math.max(0, pos.caissesSup || 0);
                const supBrut = caissesSup * supPrice;
                const supRem = computeRemise(supBrut, pos.supRemisePct, pos.supRemiseAmt);
                const supNet = Math.max(0, supBrut - supRem);
                const posTotal = backOfficeNet + mainNet + supNet;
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
                        Net : {fmtEUR(posTotal)} / mois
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

                    <div className="p-4 space-y-3">
                      <label className="block">
                        <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wide mb-1 block">
                          Nom de l'enseigne
                        </span>
                        <input
                          value={pos.name}
                          data-testid={`pos-name-${idx}`}
                          placeholder="Ex : Carrefour Tunis"
                          onChange={(e) => patchPos(pos.id, { name: e.target.value })}
                          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                        />
                      </label>

                      {/* LIGNE 1 — Module POS Back-Office */}
                      <LineCard
                        label="Module POS (Back-Office)"
                        badge="Obligatoire · Administrateur des magasins inclus"
                        badgeTone="emerald"
                      >
                        <LineGrid>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 uppercase tracking-wide mb-1 flex items-center gap-1">
                              <Lock size={10} /> Qté (fixe)
                            </label>
                            <input
                              value="1"
                              readOnly
                              disabled
                              data-testid={`pos-backoffice-qty-${idx}`}
                              className="block w-full rounded-lg border border-slate-200 bg-slate-100 text-slate-500 px-3 py-2 text-sm cursor-not-allowed nums"
                            />
                          </div>
                          <PriceField
                            label="PU forcé (€)"
                            defaultLabel={`Défaut : ${draft.pPosBackOffice} €`}
                            value={backOfficePrice}
                            testid={`pos-backoffice-price-${idx}`}
                            onChange={(v) => patchPos(pos.id, { backOfficePrice: v })}
                          />
                          <div>
                            <RemisePair
                              brut={backOfficePrice}
                              pct={pos.backOfficeRemisePct}
                              amt={pos.backOfficeRemiseAmt}
                              testidPct={`pos-backoffice-remise-pct-${idx}`}
                              testidAmt={`pos-backoffice-remise-amt-${idx}`}
                              onChange={({ pct, amt }) =>
                                patchPos(pos.id, {
                                  backOfficeRemisePct: pct,
                                  backOfficeRemiseAmt: amt,
                                })
                              }
                            />
                          </div>
                          <NetBadge label="Net Back-Office" value={backOfficeNet} />
                        </LineGrid>
                      </LineCard>

                      {/* LIGNE 2 — Caisse Principale */}
                      <LineCard
                        label="Caisse Principale (Front-Office)"
                        badge="Obligatoire · Licence 1er point de vente"
                        badgeTone="emerald"
                      >
                        <LineGrid>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 uppercase tracking-wide mb-1 flex items-center gap-1">
                              <Lock size={10} /> Qté (verrouillée)
                            </label>
                            <input
                              value="1"
                              readOnly
                              disabled
                              data-testid={`pos-caisse-principale-${idx}`}
                              className="block w-full rounded-lg border border-slate-200 bg-slate-100 text-slate-500 px-3 py-2 text-sm cursor-not-allowed nums"
                            />
                          </div>
                          <PriceField
                            label="PU forcé (€)"
                            defaultLabel={`Défaut : ${draft.pCaisse1} €`}
                            value={mainPrice}
                            testid={`pos-main-price-${idx}`}
                            onChange={(v) => patchPos(pos.id, { mainPrice: v })}
                          />
                          <div>
                            <RemisePair
                              brut={mainPrice}
                              pct={pos.mainRemisePct}
                              amt={pos.mainRemiseAmt}
                              testidPct={`pos-main-remise-pct-${idx}`}
                              testidAmt={`pos-main-remise-amt-${idx}`}
                              onChange={({ pct, amt }) =>
                                patchPos(pos.id, { mainRemisePct: pct, mainRemiseAmt: amt })
                              }
                            />
                          </div>
                          <NetBadge label="Net principale" value={mainNet} />
                        </LineGrid>
                      </LineCard>

                      {/* LIGNE 3 — Caisses supp */}
                      <LineCard label="Caisses supplémentaires (optionnelle)" tone="slate">
                        <LineGrid>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600 uppercase tracking-wide mb-1">
                              <MonitorSmartphone size={11} className="inline mr-1" /> Qté
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={caissesSup}
                              data-testid={`pos-caisses-sup-${idx}`}
                              onChange={(e) =>
                                patchPos(pos.id, {
                                  caissesSup: Math.max(0, parseInt(e.target.value) || 0),
                                })
                              }
                              className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none nums"
                            />
                          </div>
                          <PriceField
                            label="PU forcé (€ / caisse)"
                            defaultLabel={`Défaut : ${draft.pCaisseN} €`}
                            value={supPrice}
                            testid={`pos-sup-price-${idx}`}
                            onChange={(v) => patchPos(pos.id, { supPrice: v })}
                          />
                          <div>
                            <RemisePair
                              brut={supBrut}
                              pct={pos.supRemisePct}
                              amt={pos.supRemiseAmt}
                              testidPct={`pos-sup-remise-pct-${idx}`}
                              testidAmt={`pos-sup-remise-amt-${idx}`}
                              onChange={({ pct, amt }) =>
                                patchPos(pos.id, { supRemisePct: pct, supRemiseAmt: amt })
                              }
                            />
                          </div>
                          <NetBadge label="Net supp." value={supNet} hint={`${caissesSup} × ${fmtEUR(supPrice)}`} />
                        </LineGrid>
                      </LineCard>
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

function LineCard({ label, badge, badgeTone = "slate", tone = "slate", children }) {
  const bg = tone === "emerald" ? "bg-emerald-50/40" : "bg-slate-50/60";
  const bTone =
    badgeTone === "emerald"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <div className={`rounded-lg border border-slate-200 p-3 ${bg}`}>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-[0.12em]">
          {label}
        </span>
        {badge && (
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${bTone}`}>
            ✓ {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function LineGrid({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">{children}</div>;
}

function PriceField({ label, defaultLabel, value, testid, onChange }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold text-slate-600 uppercase tracking-wide mb-1">
        <Euro size={11} className="inline mr-1" /> {label}
      </label>
      <input
        type="number"
        min={0}
        step="0.01"
        value={value || 0}
        data-testid={testid}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none nums"
      />
      {defaultLabel && <p className="text-[10px] text-slate-400 mt-0.5">{defaultLabel}</p>}
    </div>
  );
}

function NetBadge({ label, value, hint }) {
  return (
    <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs">
      <div className="text-slate-500">{label}</div>
      <div className="font-display font-semibold text-slate-900 nums">{fmtEUR(value)}</div>
      {hint && <div className="text-[10px] text-slate-400 nums mt-0.5">{hint}</div>}
    </div>
  );
}
