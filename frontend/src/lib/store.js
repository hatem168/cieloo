// Central data model, persistence & calculation helpers
// All amounts are in EUR (primary). TND conversion is derived via currency.taux.

export const MODULES_DEF = [
  { id: "gpao", name: "GPAO", desc: "Gestion de production assistée" },
  { id: "negoce", name: "Négoce", desc: "Achats, ventes, commandes, BL" },
  { id: "pos", name: "CielOo POS", desc: "Point de vente & caisses" },
  { id: "crm", name: "CRM", desc: "Opportunités & relation client" },
  { id: "compta", name: "Comptabilité", desc: "Journaux, TVA, bilan, états" },
  { id: "bi", name: "Business Intelligence", desc: "KPI, tableaux de bord" },
];

export const DEFAULT_STATE = {
  // Client
  client: { raison: "", enseigne: "", adresse: "", tel: "", email: "" },
  // Contrat
  contrat: { nom: "", numero: "", date: "", validite: 30 },
  // Modules
  modules: { gpao: false, negoce: false, pos: true, crm: false, compta: false, bi: false },
  // Config
  users: 0, // extra users (admin included per module)
  caisses: 1,
  // Prices (EUR)
  pModule: 30,
  pUser: 10,
  pCaisse1: 30,
  pCaisseN: 10,
  // Services & Formation — 3 lignes (prix EUR)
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
      prix: 150, // EUR forfait
      qty: 1, // forfait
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
      prix: 120, // EUR / ½ journée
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
      prix: 90, // EUR / ½ journée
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
  // Currency
  currency: { code: "TND", sym: "TND", taux: 3.4, name: "Dinar Tunisien" },
};

const STORAGE_KEY = "cieloo_v7";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    // shallow merge with defaults to accommodate additions
    return {
      ...deepClone(DEFAULT_STATE),
      ...parsed,
      client: { ...DEFAULT_STATE.client, ...(parsed.client || {}) },
      contrat: { ...DEFAULT_STATE.contrat, ...(parsed.contrat || {}) },
      modules: { ...DEFAULT_STATE.modules, ...(parsed.modules || {}) },
      currency: { ...DEFAULT_STATE.currency, ...(parsed.currency || {}) },
      sf: normalizeSf(parsed.sf),
    };
  } catch (e) {
    return deepClone(DEFAULT_STATE);
  }
}

function normalizeSf(sf) {
  if (!Array.isArray(sf) || sf.length !== 3) return deepClone(DEFAULT_STATE.sf);
  return sf.map((l, i) => ({ ...DEFAULT_STATE.sf[i], ...l }));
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

// ---------- Formatting ----------
export function fmtEUR(n) {
  const v = Number.isFinite(+n) ? +n : 0;
  return (
    v.toLocaleString("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

export function fmtTND(n, state) {
  const taux = state?.currency?.taux || 3.4;
  const sym = state?.currency?.sym || "TND";
  const v = (Number.isFinite(+n) ? +n : 0) * taux;
  return (
    v.toLocaleString("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " " + sym
  );
}

export function fmtNumber(n, decimals = 2) {
  const v = Number.isFinite(+n) ? +n : 0;
  return v.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

// ---------- Calculations ----------
export function computeTotals(state) {
  const selModules = MODULES_DEF.filter((m) => m.id !== "pos" && state.modules[m.id]);
  const posActive = !!state.modules.pos;

  // Module rows
  const moduleRows = selModules.map((m) => ({
    id: m.id,
    label: "Module " + m.name,
    qty: 1,
    pu: state.pModule,
    total: state.pModule,
  }));

  // POS as a module row (qty = nb caisses). Split pricing: 1st caisse + N additional
  let posRow = null;
  let caissesSup = 0;
  if (posActive) {
    posRow = {
      id: "pos",
      label: "Module CielOo POS",
      qty: 1,
      pu: state.pCaisse1,
      total: state.pCaisse1,
    };
    caissesSup = Math.max(0, (state.caisses || 1) - 1);
  }

  // Users sub-row (assigned to first selected business module, or POS if no other)
  const extraUsers = Math.max(0, state.users || 0);
  const userTotal = extraUsers * state.pUser;
  const userHostId = selModules[0]?.id || (posActive ? "pos" : null);
  const userSubRow =
    extraUsers > 0 && userHostId
      ? {
          hostId: userHostId,
          label:
            "Utilisateurs " + (selModules[0]?.name || "POS"),
          qty: extraUsers,
          pu: state.pUser,
          total: userTotal,
        }
      : null;

  // POS additional caisses sub-row
  const caisseSubRow =
    posActive && caissesSup > 0
      ? {
          hostId: "pos",
          label: "Caisses supplémentaires",
          qty: caissesSup,
          pu: state.pCaisseN,
          total: caissesSup * state.pCaisseN,
        }
      : null;

  const modulesGross =
    moduleRows.reduce((s, r) => s + r.total, 0) +
    (posRow ? posRow.total : 0) +
    (userSubRow ? userSubRow.total : 0) +
    (caisseSubRow ? caisseSubRow.total : 0);

  const remiseMensAmt =
    state.rMensAmt > 0
      ? Math.min(state.rMensAmt, modulesGross)
      : (modulesGross * (state.rMensPct || 0)) / 100;
  const mensNet = Math.max(0, modulesGross - remiseMensAmt);
  const tRate = (state.tva || 0) / 100;
  const mensTva = mensNet * tRate;
  const mensTtc = mensNet + mensTva;

  // Services & Formation
  const sfLines = state.sf.map((l) => {
    const visible = l.active && (!l.requiresPOS || posActive);
    const qty = l.isFormation ? Math.max(1, l.qty || 1) : 1;
    const brut = l.prix * qty;
    const rem =
      l.remiseAmt > 0
        ? Math.min(l.remiseAmt, brut)
        : (brut * (l.remisePct || 0)) / 100;
    const net = Math.max(0, brut - rem);
    return { ...l, qty, visible, brut, rem, net, tva: net * tRate, ttc: net * (1 + tRate) };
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

  const grandNet = mensNet + sfNet;
  const grandTva = mensTva + sfTva;
  const grandTtc = mensTtc + sfTtc;

  return {
    selModules,
    posActive,
    moduleRows,
    posRow,
    userSubRow,
    caisseSubRow,
    extraUsers,
    caissesSup,
    modulesGross,
    remiseMensAmt,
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
    grandNet,
    grandTva,
    grandTtc,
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
