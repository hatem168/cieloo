// CielOo — data model, persistence & calculations (v9)
// Changements v9:
// - modules[id] = { active, price (ajustable), extraUsers (par module), remisePct, remiseAmt }
// - posInstances[i] = { id, name, caissesSup (supplémentaires uniquement), remisePct, remiseAmt }
// - plus de state.users global (users dispatché par module)

export const MODULES_DEF = [
  { id: "gpao", name: "GPAO", desc: "Gestion de production assistée" },
  { id: "negoce", name: "Négoce", desc: "Achats, ventes, commandes, BL" },
  { id: "crm", name: "CRM", desc: "Opportunités & relation client" },
  { id: "compta", name: "Comptabilité", desc: "Journaux, TVA, bilan, états" },
  { id: "bi", name: "Business Intelligence", desc: "KPI, tableaux de bord" },
];

const makeMod = (price = 30) => ({
  active: false,
  price,
  extraUsers: 0,
  remisePct: 0,
  remiseAmt: 0,
});

function newPosInstance(name = "", caissesSup = 0) {
  return {
    id: "pos_" + Math.random().toString(36).slice(2, 9),
    name,
    caissesSup: Math.max(0, caissesSup),
    remisePct: 0,
    remiseAmt: 0,
  };
}

export const DEFAULT_STATE = {
  client: { raison: "", enseigne: "", adresse: "", tel: "", email: "" },
  contrat: { nom: "", numero: "", date: "", validite: 30 },
  modules: {
    gpao: makeMod(30),
    negoce: makeMod(30),
    crm: makeMod(30),
    compta: makeMod(30),
    bi: makeMod(30),
  },
  posInstances: [newPosInstance("", 0)],
  // Prix par défaut (servent à pré-remplir les nouvelles lignes)
  pModule: 30,
  pUser: 10,
  pCaisse1: 30,
  pCaisseN: 10,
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

const STORAGE_KEY = "cieloo_v9";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalize(JSON.parse(raw));
    // Migration depuis v8 / v7 si présent
    const prev = localStorage.getItem("cieloo_v8") || localStorage.getItem("cieloo_v7");
    if (prev) {
      try {
        const next = normalize(JSON.parse(prev));
        return next;
      } catch (e) {
        /* ignore */
      }
    }
    return deepClone(DEFAULT_STATE);
  } catch (e) {
    return deepClone(DEFAULT_STATE);
  }
}

function normalize(parsed) {
  const s = deepClone(DEFAULT_STATE);
  s.client = { ...s.client, ...(parsed.client || {}) };
  s.contrat = { ...s.contrat, ...(parsed.contrat || {}) };
  s.currency = { ...s.currency, ...(parsed.currency || {}) };
  s.tva = parsed.tva ?? s.tva;
  s.pModule = parsed.pModule ?? s.pModule;
  s.pUser = parsed.pUser ?? s.pUser;
  s.pCaisse1 = parsed.pCaisse1 ?? s.pCaisse1;
  s.pCaisseN = parsed.pCaisseN ?? s.pCaisseN;
  s.rMensPct = parsed.rMensPct ?? 0;
  s.rMensAmt = parsed.rMensAmt ?? 0;

  // Modules — tolerant à v7 (bool), v8 ({active, remisePct, remiseAmt}), v9 (+ price + extraUsers)
  if (parsed.modules) {
    ["gpao", "negoce", "crm", "compta", "bi"].forEach((k) => {
      const src = parsed.modules[k];
      if (src === undefined || src === null) return;
      if (typeof src === "boolean") {
        s.modules[k] = makeMod(s.pModule);
        s.modules[k].active = src;
      } else {
        s.modules[k] = {
          active: !!src.active,
          price: typeof src.price === "number" ? src.price : s.pModule,
          extraUsers: Math.max(0, src.extraUsers || 0),
          remisePct: src.remisePct || 0,
          remiseAmt: src.remiseAmt || 0,
        };
      }
    });
  }

  // v7/v8 global `users` → distribué au 1er module actif (fallback)
  if (parsed.users && typeof parsed.users === "object" && parsed.users.count > 0) {
    const firstActive = ["negoce", "gpao", "crm", "compta", "bi"].find(
      (k) => s.modules[k]?.active
    );
    if (firstActive && s.modules[firstActive].extraUsers === 0) {
      s.modules[firstActive].extraUsers = parsed.users.count;
    }
  } else if (typeof parsed.users === "number" && parsed.users > 0) {
    const firstActive = ["negoce", "gpao", "crm", "compta", "bi"].find(
      (k) => s.modules[k]?.active
    );
    if (firstActive) s.modules[firstActive].extraUsers = parsed.users;
  }

  // POS instances
  if (Array.isArray(parsed.posInstances)) {
    s.posInstances = parsed.posInstances.map((p) => ({
      id: p.id || "pos_" + Math.random().toString(36).slice(2, 9),
      name: p.name || "",
      caissesSup:
        p.caissesSup !== undefined
          ? Math.max(0, p.caissesSup | 0)
          : Math.max(0, (p.caisses || 1) - 1),
      remisePct: p.remisePct || 0,
      remiseAmt: p.remiseAmt || 0,
    }));
  } else if (parsed.modules?.pos === true) {
    // v7 legacy
    s.posInstances = [newPosInstance("", Math.max(0, (parsed.caisses || 1) - 1))];
  }

  if (Array.isArray(parsed.sf) && parsed.sf.length === 3) {
    s.sf = parsed.sf.map((l, i) => ({ ...s.sf[i], ...l }));
  }
  return s;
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

export function createPosInstance(name = "", caissesSup = 0) {
  return newPosInstance(name, caissesSup);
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

function applyRemise(brut, remisePct, remiseAmt) {
  if (brut <= 0) return 0;
  if (remiseAmt > 0) return Math.min(remiseAmt, brut);
  return (brut * (remisePct || 0)) / 100;
}

// ---------- Calculations ----------
export function computeTotals(state) {
  const tRate = (state.tva || 0) / 100;

  const moduleRows = [];
  const moduleUserSubRows = [];

  MODULES_DEF.forEach((m) => {
    const mod = state.modules[m.id];
    if (!mod || !mod.active) return;
    const price = mod.price ?? state.pModule;
    const brut = price;
    const remise = applyRemise(brut, mod.remisePct, mod.remiseAmt);
    const net = Math.max(0, brut - remise);
    moduleRows.push({
      id: m.id,
      label: "Module " + m.name,
      qty: 1,
      pu: price,
      brut,
      remise,
      net,
      includedUsers: 1,
      extraUsers: Math.max(0, mod.extraUsers || 0),
    });
    const extra = Math.max(0, mod.extraUsers || 0);
    if (extra > 0) {
      const uBrut = extra * state.pUser;
      moduleUserSubRows.push({
        hostId: m.id,
        label: "Utilisateurs supp. — " + m.name,
        qty: extra,
        pu: state.pUser,
        brut: uBrut,
        remise: 0,
        net: uBrut,
      });
    }
  });

  const posInstances = (state.posInstances || []).map((pos) => {
    const caissesSup = Math.max(0, pos.caissesSup || 0);
    const mainBrut = state.pCaisse1;
    const extraBrut = caissesSup * state.pCaisseN;
    const brut = mainBrut + extraBrut;
    const remise = applyRemise(brut, pos.remisePct, pos.remiseAmt);
    const net = Math.max(0, brut - remise);
    const suffix = pos.name ? " — " + pos.name : "";
    return {
      id: pos.id,
      name: pos.name,
      caissesSup,
      caissesTotal: 1 + caissesSup,
      remise,
      brut,
      net,
      mainRow: {
        id: pos.id,
        label: "Module POS" + suffix + " — Caisse principale",
        qty: 1,
        pu: state.pCaisse1,
        brut: mainBrut,
        remise: 0,
        net: mainBrut,
      },
      subRow:
        caissesSup > 0
          ? {
              hostId: pos.id,
              label: "Caisses supplémentaires" + suffix,
              qty: caissesSup,
              pu: state.pCaisseN,
              brut: extraBrut,
              remise: 0,
              net: extraBrut,
            }
          : null,
      remiseRow:
        remise > 0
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

  // Totals
  const gross =
    moduleRows.reduce((s, r) => s + r.brut, 0) +
    moduleUserSubRows.reduce((s, r) => s + r.brut, 0) +
    posInstances.reduce((s, p) => s + p.brut, 0);
  const lineRemises =
    moduleRows.reduce((s, r) => s + r.remise, 0) +
    posInstances.reduce((s, p) => s + p.remise, 0);
  const subtotalAfterLineRemises = Math.max(0, gross - lineRemises);
  const globalRemise = applyRemise(subtotalAfterLineRemises, state.rMensPct, state.rMensAmt);
  const mensNet = Math.max(0, subtotalAfterLineRemises - globalRemise);
  const mensTva = mensNet * tRate;
  const mensTtc = mensNet + mensTva;

  // Services & Formation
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

  const totalExtraUsers = moduleUserSubRows.reduce((s, r) => s + r.qty, 0);
  const totalIncludedUsers = moduleRows.length; // 1 per module

  return {
    moduleRows,
    moduleUserSubRows,
    posInstances,
    posActive,
    totalExtraUsers,
    totalIncludedUsers,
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
