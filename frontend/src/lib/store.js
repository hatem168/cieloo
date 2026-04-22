// CielOo — data model, persistence & calculations
// EUR is the primary currency; TND is computed via currency.taux.

export const MODULES_DEF = [
  { id: "gpao", name: "GPAO", desc: "Gestion de production assistée" },
  { id: "negoce", name: "Négoce", desc: "Achats, ventes, commandes, BL" },
  { id: "crm", name: "CRM", desc: "Opportunités & relation client" },
  { id: "compta", name: "Comptabilité", desc: "Journaux, TVA, bilan, états" },
  { id: "bi", name: "Business Intelligence", desc: "KPI, tableaux de bord" },
];
// NB: POS n'est plus dans MODULES_DEF — géré via posInstances (multi-enseigne)

const blankMod = () => ({ active: false, remisePct: 0, remiseAmt: 0 });

function newPosInstance(name = "", caisses = 1) {
  return {
    id: "pos_" + Math.random().toString(36).slice(2, 9),
    name,
    caisses: Math.max(1, caisses),
    remisePct: 0,
    remiseAmt: 0,
  };
}

export const DEFAULT_STATE = {
  client: { raison: "", enseigne: "", adresse: "", tel: "", email: "" },
  contrat: { nom: "", numero: "", date: "", validite: 30 },
  modules: {
    gpao: blankMod(),
    negoce: blankMod(),
    crm: blankMod(),
    compta: blankMod(),
    bi: blankMod(),
  },
  users: { count: 0, remisePct: 0, remiseAmt: 0 },
  posInstances: [newPosInstance("", 1)],
  // Prix unitaires (EUR)
  pModule: 30,
  pUser: 10,
  pCaisse1: 30,
  pCaisseN: 10,
  // Services & Formation
  sf: [
    {
      id: "install",
      active: true,
      titre: "Installation & Paramétrage CielOo ERP",
      details: [
        "Ouverture du serveur de données",
        "Création des modèles de pièces (devis, BC, factures…)",
        "Paramétrage initial complet du logiciel",
        "Création des accès et profils utilisateurs",
      ],
      prix: 150,
      qty: 1,
      isFormation: false,
      remisePct: 0,
      remiseAmt: 0,
    },
    {
      id: "formBO",
      active: true,
      titre: "Formation Back Office",
      details: [
        "½ journée de formation sur les modules Back Office",
        "Périmètre : Négoce, GPAO, CRM, Comptabilité, B.I.",
      ],
      prix: 120,
      qty: 1,
      isFormation: true,
      remisePct: 0,
      remiseAmt: 0,
    },
    {
      id: "formPOS",
      active: true,
      titre: "Formation Front Office (Caissiers)",
      details: [
        "½ journée de formation dédiée au module CielOo POS",
        "Périmètre : encaissement, caisses, opérations front",
      ],
      prix: 90,
      qty: 1,
      isFormation: true,
      requiresPOS: true,
      remisePct: 0,
      remiseAmt: 0,
    },
  ],
  tva: 19,
  rMensPct: 0,
  rMensAmt: 0,
  currency: { code: "TND", sym: "TND", taux: 3.4, name: "Dinar Tunisien" },
};

const STORAGE_KEY = "cieloo_v8";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Migration légère depuis v7 si présent
      const legacy = localStorage.getItem("cieloo_v7");
      if (legacy) {
        try {
          const l = JSON.parse(legacy);
          return migrateFromV7(l);
        } catch (e) {
          // ignore
        }
      }
      return deepClone(DEFAULT_STATE);
    }
    const parsed = JSON.parse(raw);
    return normalize(parsed);
  } catch (e) {
    return deepClone(DEFAULT_STATE);
  }
}

function migrateFromV7(l) {
  const s = deepClone(DEFAULT_STATE);
  if (l.client) s.client = { ...s.client, ...l.client };
  if (l.contrat) s.contrat = { ...s.contrat, ...l.contrat };
  if (l.currency) s.currency = { ...s.currency, ...l.currency };
  s.tva = l.tva ?? s.tva;
  s.pModule = l.pModule ?? s.pModule;
  s.pUser = l.pUser ?? s.pUser;
  s.pCaisse1 = l.pCaisse1 ?? s.pCaisse1;
  s.pCaisseN = l.pCaisseN ?? s.pCaisseN;
  s.rMensPct = l.rMensPct ?? 0;
  s.rMensAmt = l.rMensAmt ?? 0;
  // Modules : boolean -> object
  if (l.modules) {
    ["gpao", "negoce", "crm", "compta", "bi"].forEach((k) => {
      if (typeof l.modules[k] === "boolean") {
        s.modules[k] = { active: l.modules[k], remisePct: 0, remiseAmt: 0 };
      } else if (l.modules[k]) {
        s.modules[k] = { ...blankMod(), ...l.modules[k] };
      }
    });
    // POS : boolean -> instance
    if (l.modules.pos) {
      s.posInstances = [newPosInstance("", l.caisses || 1)];
    } else {
      s.posInstances = [];
    }
  }
  // Users: number -> object
  if (typeof l.users === "number") {
    s.users = { count: l.users, remisePct: 0, remiseAmt: 0 };
  }
  if (Array.isArray(l.sf) && l.sf.length === 3) {
    s.sf = l.sf.map((line, i) => ({ ...s.sf[i], ...line }));
  }
  return s;
}

function normalize(parsed) {
  const s = deepClone(DEFAULT_STATE);
  return {
    ...s,
    ...parsed,
    client: { ...s.client, ...(parsed.client || {}) },
    contrat: { ...s.contrat, ...(parsed.contrat || {}) },
    currency: { ...s.currency, ...(parsed.currency || {}) },
    modules: normalizeModules(parsed.modules),
    users: { ...s.users, ...(parsed.users || {}) },
    posInstances: Array.isArray(parsed.posInstances)
      ? parsed.posInstances.map((p) => ({ ...newPosInstance(), ...p }))
      : [],
    sf: Array.isArray(parsed.sf) && parsed.sf.length === 3
      ? parsed.sf.map((l, i) => ({ ...s.sf[i], ...l }))
      : s.sf,
  };
}

function normalizeModules(m) {
  const out = {};
  ["gpao", "negoce", "crm", "compta", "bi"].forEach((k) => {
    const src = m && m[k];
    if (typeof src === "boolean") out[k] = { active: src, remisePct: 0, remiseAmt: 0 };
    else out[k] = { ...blankMod(), ...(src || {}) };
  });
  return out;
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
}

function deepClone(o) {
  return JSON.parse(JSON.stringify(o));
}

// ---------- POS helpers ----------
export function createPosInstance(name = "", caisses = 1) {
  return newPosInstance(name, caisses);
}

// ---------- Formatting ----------
export function fmtEUR(n) {
  const v = Number.isFinite(+n) ? +n : 0;
  return (
    v.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " €"
  );
}

export function fmtTND(n, state) {
  const taux = state?.currency?.taux || 3.4;
  const sym = state?.currency?.sym || "TND";
  const v = (Number.isFinite(+n) ? +n : 0) * taux;
  return (
    v.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " " + sym
  );
}

export function fmtNumber(n, decimals = 2) {
  const v = Number.isFinite(+n) ? +n : 0;
  return v.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: decimals });
}

// ---------- Remise helper ----------
function applyRemise(brut, remisePct, remiseAmt) {
  if (brut <= 0) return 0;
  if (remiseAmt > 0) return Math.min(remiseAmt, brut);
  return (brut * (remisePct || 0)) / 100;
}

// ---------- Calculations ----------
export function computeTotals(state) {
  const tRate = (state.tva || 0) / 100;

  // Business modules (hors POS)
  const moduleRows = [];
  MODULES_DEF.forEach((m) => {
    const mod = state.modules[m.id];
    if (!mod || !mod.active) return;
    const qty = 1;
    const pu = state.pModule;
    const brut = qty * pu;
    const remise = applyRemise(brut, mod.remisePct, mod.remiseAmt);
    moduleRows.push({
      id: m.id,
      label: "Module " + m.name,
      qty,
      pu,
      brut,
      remise,
      net: Math.max(0, brut - remise),
    });
  });

  // Users (ligne indépendante, remise propre)
  const userCount = Math.max(0, state.users?.count || 0);
  let userRow = null;
  if (userCount > 0) {
    const pu = state.pUser;
    const brut = userCount * pu;
    const remise = applyRemise(brut, state.users?.remisePct, state.users?.remiseAmt);
    const firstMod = moduleRows[0] || null;
    userRow = {
      hostId: firstMod?.id || (state.posInstances?.[0]?.id ?? null),
      label:
        "Utilisateurs " +
        (firstMod ? firstMod.label.replace("Module ", "") : "supplémentaires"),
      qty: userCount,
      pu,
      brut,
      remise,
      net: Math.max(0, brut - remise),
    };
  }

  // POS instances — chacune = 1 enseigne
  const posInstances = (state.posInstances || []).map((pos) => {
    const caisses = Math.max(1, pos.caisses || 1);
    const mainBrut = state.pCaisse1;
    const extraBrut = Math.max(0, caisses - 1) * state.pCaisseN;
    const brut = mainBrut + extraBrut;
    const remise = applyRemise(brut, pos.remisePct, pos.remiseAmt);
    const net = Math.max(0, brut - remise);
    const suffix = pos.name ? " — " + pos.name : "";
    return {
      id: pos.id,
      name: pos.name,
      caisses,
      remise,
      brut,
      net,
      mainRow: {
        id: pos.id,
        label: "Module POS" + suffix,
        qty: 1,
        pu: state.pCaisse1,
        brut: mainBrut,
        remise: 0,
        net: mainBrut,
      },
      subRow: caisses > 1
        ? {
            hostId: pos.id,
            label: "Caisses supplémentaires" + suffix,
            qty: caisses - 1,
            pu: state.pCaisseN,
            brut: extraBrut,
            remise: 0,
            net: extraBrut,
          }
        : null,
      // Remise s'affiche en ligne dédiée sous l'instance POS
      remiseRow: remise > 0
        ? {
            hostId: pos.id,
            label: "Remise POS" + suffix,
            qty: null,
            pu: null,
            brut: 0,
            remise,
            net: -remise,
            isRemise: true,
          }
        : null,
    };
  });

  const posActive = posInstances.length > 0;

  // Totaux abonnement
  const gross =
    moduleRows.reduce((s, r) => s + r.brut, 0) +
    (userRow ? userRow.brut : 0) +
    posInstances.reduce((s, p) => s + p.brut, 0);
  const lineRemises =
    moduleRows.reduce((s, r) => s + r.remise, 0) +
    (userRow ? userRow.remise : 0) +
    posInstances.reduce((s, p) => s + p.remise, 0);
  const subtotalAfterLineRemises = Math.max(0, gross - lineRemises);

  const globalRemise = applyRemise(
    subtotalAfterLineRemises,
    state.rMensPct,
    state.rMensAmt
  );
  const mensNet = Math.max(0, subtotalAfterLineRemises - globalRemise);
  const mensTva = mensNet * tRate;
  const mensTtc = mensNet + mensTva;

  // Services & Formation (inchangé)
  const sfLines = state.sf.map((l) => {
    const visible = l.active && (!l.requiresPOS || posActive);
    const qty = l.isFormation ? Math.max(1, l.qty || 1) : 1;
    const brut = l.prix * qty;
    const rem = applyRemise(brut, l.remisePct, l.remiseAmt);
    const net = Math.max(0, brut - rem);
    return { ...l, qty, visible, brut, rem, net, tva: net * tRate, ttc: net + net * tRate };
  });
  const sfVisible = sfLines.filter((l) => l.visible);
  const installLine = sfLines.find((l) => l.id === "install");
  const formBO = sfLines.find((l) => l.id === "formBO");
  const formPOS = sfLines.find((l) => l.id === "formPOS");
  const installNet = installLine?.visible ? installLine.net : 0;
  const formBONet = formBO?.visible ? formBO.net : 0;
  const formPOSNet = formPOS?.visible ? formPOS.net : 0;
  const formationTotal = formBONet + formPOSNet;
  const sfNet = installNet + formationTotal;
  const sfTva = sfNet * tRate;
  const sfTtc = sfNet + sfTva;

  return {
    moduleRows,
    userRow,
    posInstances,
    posActive,
    gross,
    lineRemises,
    subtotalAfterLineRemises,
    globalRemise,
    mensNet,
    mensTva,
    mensTtc,
    sfLines,
    sfVisible,
    installLine,
    formBO,
    formPOS,
    installNet,
    formBONet,
    formPOSNet,
    formationTotal,
    sfNet,
    sfTva,
    sfTtc,
    grandNet: mensNet + sfNet,
    grandTva: mensTva + sfTva,
    grandTtc: mensTtc + sfTtc,
    tva: state.tva,
  };
}

export function autoNumero() {
  const d = new Date();
  return (
    "CO-" +
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(Math.floor(Math.random() * 900) + 100)
  );
}

export function todayISO() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

export function addDays(dateISO, days) {
  const d = dateISO ? new Date(dateISO) : new Date();
  d.setDate(d.getDate() + (days || 0));
  return d;
}
