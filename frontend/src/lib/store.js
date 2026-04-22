// CielOo — data model, persistence & calculations (v10)
// Nouveautés v10:
// - Prix forçable & remise PAR LIGNE (module, users, POS main, POS sup)
// - modules[id].userPrice / userRemisePct / userRemiseAmt
// - posInstances[i].mainPrice / mainRemisePct / mainRemiseAmt
// - posInstances[i].supPrice / supRemisePct / supRemiseAmt
// - contrat.observations (zone texte libre)
// - Clause 36 mois sur proforma (texte en dur)

export const MODULES_DEF = [
  { id: "gpao", name: "GPAO", desc: "Gestion de production assistée" },
  { id: "negoce", name: "Négoce", desc: "Achats, ventes, commandes, BL" },
  { id: "crm", name: "CRM", desc: "Opportunités & relation client" },
  { id: "compta", name: "Comptabilité", desc: "Journaux, TVA, bilan, états" },
  { id: "bi", name: "Business Intelligence", desc: "KPI, tableaux de bord" },
];

const makeMod = (price = 30, userPrice = 10) => ({
  active: false,
  price,
  remisePct: 0,
  remiseAmt: 0,
  extraUsers: 0,
  userPrice,
  userRemisePct: 0,
  userRemiseAmt: 0,
});

function newPosInstance(
  name = "",
  caissesSup = 0,
  pBackOffice = 40,
  pMain = 40,
  pSup = 20
) {
  return {
    id: "pos_" + Math.random().toString(36).slice(2, 9),
    name,
    // Ligne 1 — Module POS Back-Office (obligatoire)
    backOfficePrice: pBackOffice,
    backOfficeRemisePct: 0,
    backOfficeRemiseAmt: 0,
    // Ligne 2 — Caisse Principale (obligatoire)
    mainPrice: pMain,
    mainRemisePct: 0,
    mainRemiseAmt: 0,
    // Ligne 3 — Caisses supplémentaires (optionnelle)
    caissesSup: Math.max(0, caissesSup),
    supPrice: pSup,
    supRemisePct: 0,
    supRemiseAmt: 0,
  };
}

export const DEFAULT_STATE = {
  client: { raison: "", enseigne: "", adresse: "", tel: "", email: "" },
  contrat: { nom: "", numero: "", date: "", validite: 30, observations: "" },
  modules: {
    gpao: makeMod(),
    negoce: makeMod(),
    crm: makeMod(),
    compta: makeMod(),
    bi: makeMod(),
  },
  posInstances: [newPosInstance("", 0)],
  // Tarifs par défaut (alimentent le pré-remplissage)
  pModule: 30,
  pUser: 10,
  pPosBackOffice: 40,
  pCaisse1: 40,
  pCaisseN: 20,
  // Affichage Pro Forma : "multi" (EUR + TND) ou "mono" (EUR uniquement)
  displayMode: "multi",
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

const STORAGE_KEY = "cieloo_v12";
const LEGACY_KEYS = ["cieloo_v11", "cieloo_v10", "cieloo_v9", "cieloo_v8", "cieloo_v7"];

// ---------- Archive (multi-devis) layer ----------
// Structure : { activeId, list: [{id, updatedAt, status}], data: { [id]: state } }

const STATUSES = ["brouillon", "envoye", "signe"];

function newDevisId() {
  return "devis_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function freshDevisState() {
  const s = deepClone(DEFAULT_STATE);
  s.contrat.numero = autoNumero();
  s.contrat.date = todayISO();
  return s;
}

function ensureIndex(archive) {
  archive.list = (archive.list || []).map((it) => {
    const st = archive.data[it.id];
    if (!st) return it;
    return { ...it, ...extractIndex(st) };
  });
  return archive;
}

function extractIndex(state) {
  const t = computeTotals(state);
  return {
    clientName:
      (state.client?.raison || state.client?.enseigne || "").trim() || "Sans nom",
    numero: state.contrat?.numero || "",
    date: state.contrat?.date || "",
    contractName: state.contrat?.nom || "",
    monthlyNet: t.mensNet,
    grandNet: t.grandNet,
    modulesCount:
      Object.values(state.modules || {}).filter((m) => m?.active).length +
      (state.posInstances?.length || 0),
    updatedAt: Date.now(),
  };
}

export function loadArchive() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.data && parsed.activeId) {
        // Normalize each state in archive
        const data = {};
        Object.keys(parsed.data).forEach((k) => {
          data[k] = normalize(parsed.data[k]);
        });
        return ensureIndex({
          activeId: parsed.activeId,
          list: parsed.list || [],
          data,
        });
      }
    }
    // Migration from single-devis legacy keys
    for (const k of LEGACY_KEYS) {
      const legacy = localStorage.getItem(k);
      if (legacy) {
        try {
          const st = normalize(JSON.parse(legacy));
          const id = newDevisId();
          const archive = {
            activeId: id,
            list: [{ id, status: "brouillon", createdAt: Date.now(), ...extractIndex(st) }],
            data: { [id]: st },
          };
          saveArchive(archive);
          return archive;
        } catch (e) {
          /* ignore */
        }
      }
    }
    // Fresh
    const id = newDevisId();
    const st = freshDevisState();
    const archive = {
      activeId: id,
      list: [{ id, status: "brouillon", createdAt: Date.now(), ...extractIndex(st) }],
      data: { [id]: st },
    };
    saveArchive(archive);
    return archive;
  } catch (e) {
    const id = newDevisId();
    const st = freshDevisState();
    return {
      activeId: id,
      list: [{ id, status: "brouillon", createdAt: Date.now(), ...extractIndex(st) }],
      data: { [id]: st },
    };
  }
}

export function saveArchive(archive) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(archive));
  } catch (e) {
    /* ignore */
  }
}

// Upsert active state + refresh index entry
export function updateActiveState(archive, nextState) {
  const id = archive.activeId;
  const data = { ...archive.data, [id]: nextState };
  const list = archive.list.map((it) =>
    it.id === id ? { ...it, ...extractIndex(nextState) } : it
  );
  const next = { ...archive, data, list };
  saveArchive(next);
  return next;
}

export function createDevis(archive) {
  const id = newDevisId();
  const st = freshDevisState();
  const entry = { id, status: "brouillon", createdAt: Date.now(), ...extractIndex(st) };
  const next = {
    activeId: id,
    list: [entry, ...archive.list],
    data: { ...archive.data, [id]: st },
  };
  saveArchive(next);
  return next;
}

export function duplicateDevisIn(archive, sourceId) {
  const src = archive.data[sourceId];
  if (!src) return archive;
  const clone = deepClone(src);
  const oldName = clone.contrat?.nom || "";
  clone.contrat = {
    ...clone.contrat,
    numero: autoNumero(),
    date: todayISO(),
    nom: oldName ? oldName + " (copie)" : "Copie d'une offre",
  };
  const id = newDevisId();
  const entry = { id, status: "brouillon", createdAt: Date.now(), ...extractIndex(clone) };
  const next = {
    activeId: id,
    list: [entry, ...archive.list],
    data: { ...archive.data, [id]: clone },
  };
  saveArchive(next);
  return next;
}

export function switchDevisIn(archive, id) {
  if (!archive.data[id]) return archive;
  const next = { ...archive, activeId: id };
  saveArchive(next);
  return next;
}

export function deleteDevisIn(archive, id) {
  const list = archive.list.filter((it) => it.id !== id);
  const data = { ...archive.data };
  delete data[id];
  let activeId = archive.activeId;
  if (activeId === id) {
    activeId = list[0]?.id;
    if (!activeId) {
      // No devis left: create a fresh one
      const nid = newDevisId();
      const st = freshDevisState();
      list.push({ id: nid, status: "brouillon", createdAt: Date.now(), ...extractIndex(st) });
      data[nid] = st;
      activeId = nid;
    }
  }
  const next = { activeId, list, data };
  saveArchive(next);
  return next;
}

export function setDevisStatus(archive, id, status) {
  if (!STATUSES.includes(status)) return archive;
  const list = archive.list.map((it) => (it.id === id ? { ...it, status } : it));
  const next = { ...archive, list };
  saveArchive(next);
  return next;
}

export function getActiveState(archive) {
  return archive.data[archive.activeId] || freshDevisState();
}

export const STATUS_LABELS = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  signe: "Signé",
};

export const STATUS_TONES = {
  brouillon: "bg-slate-100 text-slate-700 border-slate-200",
  envoye: "bg-blue-50 text-blue-700 border-blue-200",
  signe: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

// Backward-compatible helpers (used before multi-devis)
export function loadState() {
  return getActiveState(loadArchive());
}

export function saveState(state) {
  const arch = loadArchive();
  saveArchive(updateActiveState(arch, state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
}

function normalize(parsed) {
  const s = deepClone(DEFAULT_STATE);
  s.client = { ...s.client, ...(parsed.client || {}) };
  s.contrat = { ...s.contrat, ...(parsed.contrat || {}) };
  s.currency = { ...s.currency, ...(parsed.currency || {}) };
  s.tva = parsed.tva ?? s.tva;
  s.pModule = parsed.pModule ?? s.pModule;
  s.pUser = parsed.pUser ?? s.pUser;
  s.pPosBackOffice = parsed.pPosBackOffice ?? s.pPosBackOffice;
  s.pCaisse1 = parsed.pCaisse1 ?? s.pCaisse1;
  s.pCaisseN = parsed.pCaisseN ?? s.pCaisseN;
  s.displayMode = parsed.displayMode === "mono" ? "mono" : "multi";
  s.rMensPct = parsed.rMensPct ?? 0;
  s.rMensAmt = parsed.rMensAmt ?? 0;

  // Modules
  if (parsed.modules) {
    ["gpao", "negoce", "crm", "compta", "bi"].forEach((k) => {
      const src = parsed.modules[k];
      if (src == null) return;
      if (typeof src === "boolean") {
        s.modules[k] = makeMod(s.pModule, s.pUser);
        s.modules[k].active = src;
      } else {
        s.modules[k] = {
          active: !!src.active,
          price: typeof src.price === "number" ? src.price : s.pModule,
          remisePct: src.remisePct || 0,
          remiseAmt: src.remiseAmt || 0,
          extraUsers: Math.max(0, src.extraUsers || 0),
          userPrice: typeof src.userPrice === "number" ? src.userPrice : s.pUser,
          userRemisePct: src.userRemisePct || 0,
          userRemiseAmt: src.userRemiseAmt || 0,
        };
      }
    });
  }
  // v7/v8 users global
  if (parsed.users) {
    const count =
      typeof parsed.users === "number" ? parsed.users : parsed.users.count || 0;
    if (count > 0) {
      const firstActive = ["negoce", "gpao", "crm", "compta", "bi"].find(
        (k) => s.modules[k]?.active
      );
      if (firstActive && s.modules[firstActive].extraUsers === 0) {
        s.modules[firstActive].extraUsers = count;
      }
    }
  }

  // POS instances
  if (Array.isArray(parsed.posInstances)) {
    s.posInstances = parsed.posInstances.map((p) => ({
      id: p.id || "pos_" + Math.random().toString(36).slice(2, 9),
      name: p.name || "",
      backOfficePrice:
        typeof p.backOfficePrice === "number" ? p.backOfficePrice : s.pPosBackOffice,
      backOfficeRemisePct: p.backOfficeRemisePct || 0,
      backOfficeRemiseAmt: p.backOfficeRemiseAmt || 0,
      mainPrice: typeof p.mainPrice === "number" ? p.mainPrice : s.pCaisse1,
      mainRemisePct: p.mainRemisePct ?? p.remisePct ?? 0,
      mainRemiseAmt: p.mainRemiseAmt ?? p.remiseAmt ?? 0,
      caissesSup:
        p.caissesSup !== undefined
          ? Math.max(0, p.caissesSup | 0)
          : Math.max(0, (p.caisses || 1) - 1),
      supPrice: typeof p.supPrice === "number" ? p.supPrice : s.pCaisseN,
      supRemisePct: p.supRemisePct || 0,
      supRemiseAmt: p.supRemiseAmt || 0,
    }));
  } else if (parsed.modules?.pos === true) {
    s.posInstances = [
      newPosInstance(
        "",
        Math.max(0, (parsed.caisses || 1) - 1),
        s.pPosBackOffice,
        s.pCaisse1,
        s.pCaisseN
      ),
    ];
  }

  if (Array.isArray(parsed.sf) && parsed.sf.length === 3) {
    s.sf = parsed.sf.map((l, i) => ({ ...s.sf[i], ...l }));
  }
  return s;
}

function deepClone(o) {
  return JSON.parse(JSON.stringify(o));
}

export function createPosInstance(name = "", caissesSup = 0, pMain = 30, pSup = 10) {
  return newPosInstance(name, caissesSup, pMain, pSup);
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

// ---------- Remise helpers ----------
export function computeRemise(brut, remisePct, remiseAmt) {
  if (brut <= 0) return 0;
  if (remiseAmt > 0) return Math.min(remiseAmt, brut);
  return (brut * (remisePct || 0)) / 100;
}

// Bidirectionnel : % → € et € → %
export function pctFromAmt(amt, brut) {
  if (!brut) return 0;
  return Math.max(0, Math.min(100, (amt / brut) * 100));
}
export function amtFromPct(pct, brut) {
  if (!brut) return 0;
  return Math.max(0, Math.min(brut, (brut * pct) / 100));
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
    const remise = computeRemise(brut, mod.remisePct, mod.remiseAmt);
    const net = Math.max(0, brut - remise);
    moduleRows.push({
      id: m.id,
      label: "Module " + m.name,
      qty: 1,
      pu: price,
      brut,
      remise,
      remisePct: mod.remisePct || 0,
      remiseAmt: mod.remiseAmt || 0,
      net,
      includedUsers: 1,
      extraUsers: Math.max(0, mod.extraUsers || 0),
    });
    const extra = Math.max(0, mod.extraUsers || 0);
    if (extra > 0) {
      const uPrice = mod.userPrice ?? state.pUser;
      const uBrut = extra * uPrice;
      const uRemise = computeRemise(uBrut, mod.userRemisePct, mod.userRemiseAmt);
      moduleUserSubRows.push({
        hostId: m.id,
        label: "Utilisateurs supp. — " + m.name,
        qty: extra,
        pu: uPrice,
        brut: uBrut,
        remise: uRemise,
        remisePct: mod.userRemisePct || 0,
        remiseAmt: mod.userRemiseAmt || 0,
        net: Math.max(0, uBrut - uRemise),
      });
    }
  });

  const posInstances = (state.posInstances || []).map((pos) => {
    const caissesSup = Math.max(0, pos.caissesSup || 0);
    const backOfficePrice = pos.backOfficePrice ?? state.pPosBackOffice;
    const mainPrice = pos.mainPrice ?? state.pCaisse1;
    const supPrice = pos.supPrice ?? state.pCaisseN;

    const backOfficeBrut = backOfficePrice;
    const mainBrut = mainPrice;
    const supBrut = caissesSup * supPrice;

    const backOfficeRemise = computeRemise(
      backOfficeBrut,
      pos.backOfficeRemisePct,
      pos.backOfficeRemiseAmt
    );
    const mainRemise = computeRemise(mainBrut, pos.mainRemisePct, pos.mainRemiseAmt);
    const supRemise = computeRemise(supBrut, pos.supRemisePct, pos.supRemiseAmt);

    const backOfficeNet = Math.max(0, backOfficeBrut - backOfficeRemise);
    const mainNet = Math.max(0, mainBrut - mainRemise);
    const supNet = Math.max(0, supBrut - supRemise);

    const brut = backOfficeBrut + mainBrut + supBrut;
    const remise = backOfficeRemise + mainRemise + supRemise;
    const net = backOfficeNet + mainNet + supNet;
    const suffix = pos.name ? " — " + pos.name : "";

    return {
      id: pos.id,
      name: pos.name,
      caissesSup,
      caissesTotal: 1 + caissesSup,
      brut,
      remise,
      net,
      backOfficeRow: {
        id: pos.id + "-bo",
        label: "Module POS (Back-Office)" + suffix,
        qty: 1,
        pu: backOfficePrice,
        brut: backOfficeBrut,
        remise: backOfficeRemise,
        remisePct: pos.backOfficeRemisePct || 0,
        remiseAmt: pos.backOfficeRemiseAmt || 0,
        net: backOfficeNet,
      },
      mainRow: {
        id: pos.id + "-main",
        hostId: pos.id,
        label: "Caisse Principale (Front-Office)" + suffix,
        qty: 1,
        pu: mainPrice,
        brut: mainBrut,
        remise: mainRemise,
        remisePct: pos.mainRemisePct || 0,
        remiseAmt: pos.mainRemiseAmt || 0,
        net: mainNet,
      },
      subRow:
        caissesSup > 0
          ? {
              hostId: pos.id,
              label: "Caisses supplémentaires" + suffix,
              qty: caissesSup,
              pu: supPrice,
              brut: supBrut,
              remise: supRemise,
              remisePct: pos.supRemisePct || 0,
              remiseAmt: pos.supRemiseAmt || 0,
              net: supNet,
            }
          : null,
    };
  });

  const posActive = posInstances.length > 0;

  const gross =
    moduleRows.reduce((s, r) => s + r.brut, 0) +
    moduleUserSubRows.reduce((s, r) => s + r.brut, 0) +
    posInstances.reduce((s, p) => s + p.brut, 0);
  const lineRemises =
    moduleRows.reduce((s, r) => s + r.remise, 0) +
    moduleUserSubRows.reduce((s, r) => s + r.remise, 0) +
    posInstances.reduce((s, p) => s + p.remise, 0);
  const subtotalAfterLineRemises = Math.max(0, gross - lineRemises);
  const globalRemise = computeRemise(subtotalAfterLineRemises, state.rMensPct, state.rMensAmt);
  const mensNet = Math.max(0, subtotalAfterLineRemises - globalRemise);
  const mensTva = mensNet * tRate;
  const mensTtc = mensNet + mensTva;

  const sfLines = state.sf.map((l) => {
    const visible = l.active && (!l.requiresPOS || posActive);
    const qty = l.isFormation ? Math.max(1, l.qty || 1) : 1;
    const brut = l.prix * qty;
    const rem = computeRemise(brut, l.remisePct, l.remiseAmt);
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
  const totalIncludedUsers = moduleRows.length;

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

// Clause contractuelle (non modifiable)
export const LEGAL_CLAUSE =
  "En apposant sa signature et en acceptant le présent devis, le Client reconnaît passer une commande ferme et irrévocable. Cette acceptation constitue un engagement contractuel définitif pour une durée ferme de trente-six (36) mois, non résiliable par anticipation.";
