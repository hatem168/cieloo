import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Blocks,
  Sliders,
  GraduationCap,
  Receipt,
  Minus,
  Plus,
  Users,
  MonitorSmartphone,
  ExternalLink,
  Sparkles,
  Store,
  Trash2,
  Lock,
} from "lucide-react";
import { MODULES_DEF, fmtEUR, fmtTND, computeTotals, createPosInstance } from "@/lib/store";
import RecapTable from "@/components/RecapTable";

const STEPS = [
  { key: 1, label: "Modules", icon: Blocks },
  { key: 2, label: "Configuration", icon: Sliders },
  { key: 3, label: "Services", icon: GraduationCap },
  { key: 4, label: "Récapitulatif", icon: Receipt },
];

export default function Prospect() {
  const { draft, updateDraft, commitDraft, state } = useApp();
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const t = computeTotals(draft);

  useEffect(() => {
    const id = setTimeout(() => commitDraft(), 400);
    return () => clearTimeout(id);
  }, [draft, commitDraft]);

  const toggleMod = (id) =>
    updateDraft((d) => ({
      ...d,
      modules: {
        ...d.modules,
        [id]: { ...d.modules[id], active: !d.modules[id].active },
      },
    }));

  const setModExtraUsers = (id, v) =>
    updateDraft((d) => ({
      ...d,
      modules: {
        ...d.modules,
        [id]: { ...d.modules[id], extraUsers: Math.max(0, parseInt(v) || 0) },
      },
    }));

  const addPos = () =>
    updateDraft((d) => ({ ...d, posInstances: [...d.posInstances, createPosInstance("", 0)] }));

  const removePos = (id) =>
    updateDraft((d) => ({
      ...d,
      posInstances: d.posInstances.filter((p) => p.id !== id),
    }));

  const setPosField = (id, field, value) =>
    updateDraft((d) => ({
      ...d,
      posInstances: d.posInstances.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));

  const activeModules = MODULES_DEF.filter((m) => draft.modules[m.id]?.active);

  return (
    <div className="min-h-screen w-full bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-10">
        <div className="flex items-center gap-5">
          <button
            onClick={() => navigate("/admin/apercu")}
            data-testid="prospect-back-admin"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft size={16} /> Back-office
          </button>
          <div className="font-display text-xl tracking-tight">
            <span className="font-bold text-slate-900">Ciel</span>
            <span className="font-light italic text-blue-600">Oo</span>
          </div>
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold">
            <Sparkles size={12} /> Composez votre offre
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase tracking-[0.15em]">Total mensuel HT</div>
            <div className="font-display font-semibold text-slate-900 nums">{fmtEUR(t.mensNet)}</div>
          </div>
          <button
            onClick={() => navigate("/proforma")}
            data-testid="prospect-proforma-btn"
            className="hidden md:inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <ExternalLink size={14} /> Pro Forma
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-10">
        <div className="flex items-center justify-between relative mb-10" data-testid="wizard-steps">
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200 -z-10" />
          <div
            className="absolute top-5 left-0 h-0.5 bg-blue-600 transition-all duration-500 -z-10"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />
          {STEPS.map((s) => {
            const active = s.key === step;
            const done = s.key < step;
            const Icon = s.icon;
            return (
              <button
                key={s.key}
                onClick={() => setStep(s.key)}
                data-testid={`wizard-step-${s.key}`}
                className="flex flex-col items-center gap-2 bg-slate-50 px-2 transition-colors"
              >
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                    active
                      ? "border-blue-600 bg-white text-blue-600 ring-4 ring-blue-100"
                      : done
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-400"
                  }`}
                >
                  {done ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
                </div>
                <span
                  className={`text-xs font-medium ${
                    active ? "text-blue-700" : done ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <Section
            title="Choisissez vos modules"
            subtitle="Chaque module inclut 1 administrateur métier · POS en multi-enseignes à l'étape suivante"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MODULES_DEF.map((m) => {
                const mod = draft.modules[m.id];
                const active = mod?.active;
                const price = mod.price ?? draft.pModule;
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleMod(m.id)}
                    data-testid={`prospect-mod-${m.id}`}
                    className={`text-left rounded-xl border p-5 transition-all ${
                      active
                        ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20 shadow-md"
                        : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="font-display font-semibold text-slate-900 text-base">{m.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{m.desc}</div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
                          active ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"
                        }`}
                      >
                        {active && <Check size={14} strokeWidth={3} />}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="text-sm font-semibold text-blue-700 nums">{price} € / mois</div>
                      <div className="text-[11px] text-emerald-600 font-medium">✓ Admin inclus</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <NavButtons onNext={() => setStep(2)} nextLabel="Configuration" />
          </Section>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <Section
            title="Configurez vos accès"
            subtitle="Utilisateurs par module · Enseignes POS (caisses principales + supplémentaires)"
          >
            {/* Users per module */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Users size={16} className="text-blue-600" />
                <div className="font-display font-semibold text-slate-900 text-sm">
                  Utilisateurs par module
                </div>
              </div>
              <div className="text-xs text-slate-500 mb-4">
                1 administrateur inclus par module · {draft.pUser} € / utilisateur supplémentaire / mois
              </div>

              {activeModules.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/40 py-6 text-center text-sm text-slate-500">
                  Activez au moins un module à l'étape 1.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeModules.map((m) => {
                    const mod = draft.modules[m.id];
                    const extra = mod.extraUsers || 0;
                    const cost = extra * draft.pUser;
                    return (
                      <div
                        key={m.id}
                        className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3 items-center rounded-lg border border-slate-200 bg-slate-50/40 p-3"
                      >
                        <div>
                          <div className="font-display font-semibold text-slate-900 text-sm">
                            {m.name}
                          </div>
                          <div className="text-xs text-emerald-700 font-medium mt-0.5">
                            ✓ 1 utilisateur Back-office inclus
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                            Utilisateurs supp.
                          </div>
                          <Stepper
                            value={extra}
                            onChange={(v) => setModExtraUsers(m.id, v)}
                            min={0}
                            testid={`prospect-mod-users-${m.id}`}
                          />
                        </div>
                        <div className="text-right md:min-w-[120px]">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Coût</div>
                          <div className="font-display font-semibold text-slate-900 nums">
                            {fmtEUR(cost)} / mois
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* POS Instances */}
            <div className="rounded-xl border border-slate-200 bg-white p-5" data-testid="prospect-pos-section">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Store size={16} className="text-blue-600" />
                  <div>
                    <div className="font-display font-semibold text-slate-900 text-sm">
                      Enseignes CielOo POS
                    </div>
                    <div className="text-xs text-slate-500">
                      1 Caisse Principale + (n) Caisses supplémentaires par enseigne
                    </div>
                  </div>
                </div>
                <button
                  onClick={addPos}
                  data-testid="prospect-pos-add"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  <Plus size={14} /> Ajouter une enseigne
                </button>
              </div>

              {draft.posInstances.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/40 py-8 text-center text-sm text-slate-500">
                  Aucune enseigne POS configurée.
                </div>
              ) : (
                <div className="space-y-2">
                  {draft.posInstances.map((pos, idx) => {
                    const total = 1 + (pos.caissesSup || 0);
                    const boPrice = pos.backOfficePrice ?? draft.pPosBackOffice;
                    const mainPrice = pos.mainPrice ?? draft.pCaisse1;
                    const supPrice = pos.supPrice ?? draft.pCaisseN;
                    const brut = boPrice + mainPrice + (pos.caissesSup || 0) * supPrice;
                    return (
                      <div
                        key={pos.id}
                        className="rounded-lg border border-slate-200 bg-slate-50/40 p-3 space-y-3"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
                          <input
                            value={pos.name}
                            placeholder={`Nom de l'enseigne #${idx + 1} (ex : Carrefour Tunis)`}
                            data-testid={`prospect-pos-name-${idx}`}
                            onChange={(e) => setPosField(pos.id, "name", e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                          />
                          <button
                            onClick={() => removePos(pos.id)}
                            data-testid={`prospect-pos-remove-${idx}`}
                            className="p-2 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors justify-self-end"
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5 flex items-center gap-1.5">
                              <Lock size={10} /> Back-Office
                            </div>
                            <div className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 nums">
                              1 · {boPrice} €
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5 flex items-center gap-1.5">
                              <Lock size={10} /> Caisse principale
                            </div>
                            <div className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 nums">
                              1 · {mainPrice} €
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                              Caisses supp. ({supPrice} €)
                            </div>
                            <Stepper
                              value={pos.caissesSup || 0}
                              onChange={(v) =>
                                setPosField(pos.id, "caissesSup", Math.max(0, parseInt(v) || 0))
                              }
                              min={0}
                              testid={`prospect-pos-caisses-sup-${idx}`}
                            />
                          </div>
                          <div className="text-right md:text-left">
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              {total} caisse(s) · Brut
                            </div>
                            <div className="font-display font-semibold text-blue-700 nums">
                              {fmtEUR(brut)} / mois
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <NavButtons onPrev={() => setStep(1)} onNext={() => setStep(3)} nextLabel="Services & Formation" />
          </Section>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <Section title="Services & Formation" subtitle="Prestations uniques facturées à la mise en service">
            <div className="space-y-4">
              {draft.sf.map((l, i) => {
                if (l.requiresPOS && draft.posInstances.length === 0) return null;
                if (!l.active) return null;
                return (
                  <div key={l.id} className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1 min-w-[240px]">
                        <div className="font-display font-semibold text-slate-900">{l.titre}</div>
                        <ul className="mt-2 text-xs text-slate-500 space-y-1">
                          {l.details.map((d, j) => (
                            <li key={j} className="flex gap-2">
                              <span className="text-blue-600">·</span>
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center gap-4">
                        {l.isFormation && (
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                              Quantité (½ j)
                            </div>
                            <Stepper
                              value={l.qty}
                              onChange={(v) =>
                                updateDraft((d) => ({
                                  ...d,
                                  sf: d.sf.map((x, idx) =>
                                    idx === i ? { ...x, qty: Math.max(1, parseInt(v) || 1) } : x
                                  ),
                                }))
                              }
                              min={1}
                              testid={`prospect-sf-qty-${l.id}`}
                            />
                          </div>
                        )}
                        <div className="text-right">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                            {l.isFormation ? `${l.qty} × ${l.prix} €` : "Forfait"}
                          </div>
                          <div className="font-display font-semibold text-blue-700 text-lg nums">
                            {fmtEUR(l.isFormation ? l.qty * l.prix : l.prix)}
                          </div>
                          <div className="text-[11px] text-slate-400 nums">
                            ≈ {fmtTND(l.isFormation ? l.qty * l.prix : l.prix, state)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl bg-[#0B1220] text-white px-6 py-4 flex items-center justify-between" data-testid="sf-subtotal">
              <div>
                <div className="text-[10px] uppercase tracking-[0.15em] text-slate-400">
                  Sous-total Service &amp; Formation
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {t.sfVisible.length} prestation(s) · paiement unique
                </div>
              </div>
              <div className="text-right">
                <div className="font-display font-bold text-2xl nums">{fmtEUR(t.sfNet)}</div>
                <div className="text-xs text-slate-400 nums">
                  TTC : {fmtEUR(t.sfTtc)} · ≈ {fmtTND(t.sfNet, state)}
                </div>
              </div>
            </div>
            <NavButtons onPrev={() => setStep(2)} onNext={() => setStep(4)} nextLabel="Récapitulatif" />
          </Section>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <Section title="Récapitulatif de votre offre" subtitle="Vérifiez le détail avant de générer la proposition commerciale">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6">
                <div className="text-xs uppercase tracking-[0.15em] text-blue-100">Abonnement mensuel HT</div>
                <div className="font-display font-bold text-4xl mt-2 nums">{fmtEUR(t.mensNet)}</div>
                <div className="text-xs text-blue-100 mt-1 nums">≈ {fmtTND(t.mensNet, state)} / mois</div>
              </div>
              <div className="rounded-2xl bg-[#0B1220] text-white p-6">
                <div className="text-xs uppercase tracking-[0.15em] text-slate-400">Services & Installation HT</div>
                <div className="font-display font-bold text-4xl mt-2 nums">{fmtEUR(t.sfNet)}</div>
                <div className="text-xs text-slate-400 mt-1 nums">
                  ≈ {fmtTND(t.sfNet, state)} · paiement unique
                </div>
              </div>
            </div>
            <RecapTable state={draft} totals={t} />
            <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
              <button
                onClick={() => setStep(3)}
                data-testid="prospect-prev-step"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft size={14} /> Retour
              </button>
              <button
                onClick={() => navigate("/proforma")}
                data-testid="prospect-generate-btn"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Générer ma proposition commerciale <ArrowRight size={16} />
              </button>
            </div>
          </Section>
        )}

        <div className="h-20" />
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div className="mb-10 mt-6">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-slate-900 tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 mt-2">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function NavButtons({ onPrev, onNext, nextLabel = "Suivant" }) {
  return (
    <div className="mt-8 flex items-center justify-between flex-wrap gap-3">
      {onPrev ? (
        <button
          onClick={onPrev}
          data-testid="wizard-prev-btn"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft size={14} /> Retour
        </button>
      ) : (
        <span />
      )}
      <button
        onClick={onNext}
        data-testid="wizard-next-btn"
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
      >
        {nextLabel} <ArrowRight size={16} />
      </button>
    </div>
  );
}

function Stepper({ value, onChange, min = 0, testid }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, (value || 0) - 1))}
        data-testid={`${testid}-dec`}
        className="w-8 h-8 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 transition-colors"
      >
        <Minus size={14} />
      </button>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid={`${testid}-input`}
        className="w-12 text-center text-sm font-semibold text-slate-900 outline-none bg-transparent nums"
        min={min}
      />
      <button
        type="button"
        onClick={() => onChange((value || 0) + 1)}
        data-testid={`${testid}-inc`}
        className="w-8 h-8 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 transition-colors"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
