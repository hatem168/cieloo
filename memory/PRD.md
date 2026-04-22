# CielOo ERP — Gestion des Devis (PRD)

## Problème initial
Refonte du module "Gestion des Devis" : ajout d'un bouton Enregistrer explicite sur chaque fiche admin (persistance), récapitulatif structuré (modules avec sous-lignes utilisateurs, formations Back/Front Office distinctes, arborescence des totaux Services & Installation), design clair minimaliste moderne, export PDF, monnaie principale EUR avec équivalent TND.

## Architecture
- **Stack** : React 19 SPA (CRA + Craco), TailwindCSS, lucide-react, react-router-dom v7
- **Persistance** : `localStorage` (clé `cieloo_v7`) — pas de backend
- **Auth** : `sessionStorage` (clé `cieloo_auth`) — comptes hardcodés (admin/commercial avec mdp `cieloo2025`)
- **Typographie** : Outfit (display) + Manrope (body) via Google Fonts
- **Design** : palette slate/blue Swiss minimaliste (Pennylane/Qonto inspired)

## Fichiers clés
- `src/App.js` — Routes et RequireAuth
- `src/context/AppContext.jsx` — state + draft (double-buffer pour bouton Enregistrer)
- `src/lib/store.js` — DEFAULT_STATE, computeTotals, formatage EUR/TND
- `src/components/RecapTable.jsx` — Tableau récapitulatif refondu (structure spec)
- `src/pages/Login.jsx`, `AdminLayout.jsx`, `admin/*.jsx` (8 panneaux), `Prospect.jsx`, `ProForma.jsx`

## Fonctionnalités livrées (22/04/2026)
- [x] Login page + garde d'auth sur toutes les routes admin/prospect/proforma
- [x] **Bouton "Enregistrer" explicite** sur les 7 fiches admin (Client, Contrat, Modules, Tarifs, TVA, Remises, Devises) — double-buffer draft/state, toast de confirmation vert, bouton Annuler
- [x] Persistance localStorage : données conservées entre navigations et après rafraîchissement (F5)
- [x] **Récapitulatif restructuré** :
  - Section Modules : colonnes `Libellé | Qté | PU (€) | Équivalent (TND) | Total`
  - Sous-ligne `Utilisateurs <Module>` indentée juste sous le 1er module business
  - Sous-ligne `Caisses supplémentaires` indentée sous le module POS
  - Section Formation : `Formation Back Office` et `Formation Front Office (Caissiers)` distinctes avec qté `1 × ½ j`
- [x] **Arborescence totaux** : `TOTAL SERVICES & INSTALLATION` → Installation (forfait) + Formation → Back Office / Front Office → `TOTAL GÉNÉRAL`
- [x] Wizard Prospect 4 étapes avec stepper visuel (Modules → Configuration → Services → Récapitulatif)
- [x] Gestion des caisses POS (1ère + additionnelles, visible uniquement si POS actif)
- [x] Double affichage EUR (principal) + TND (secondaire, taux configurable, défaut 3.4)
- [x] TVA configurable (19% par défaut) avec simulation HT/TVA/TTC
- [x] Remises globales % ou montant sur abonnement
- [x] **Pro Forma imprimable** avec structure conforme + bouton "Imprimer/Télécharger PDF" (déclenche `window.print()`)
- [x] 6 modules essentiels (GPAO, Négoce, POS, CRM, Comptabilité, BI) avec admin inclus
- [x] Configuration indépendante des 3 lignes Service & Formation (Install + 2 Formations)

## Testing
- Frontend testing : 18/18 flows critiques OK (iteration_1.json, 100% success rate)
- Pas de backend → testing_type = frontend only

## Backlog / Améliorations possibles
- Export PDF natif via `jsPDF` + `html2canvas` (au lieu de `window.print()`)
- Historique des devis (multi-devis) avec sélecteur de fiche
- Duplication d'une offre existante
- Envoi par email (Resend/SendGrid)
- Authentification multi-utilisateurs avec rôles
- Export Excel / CSV du récapitulatif
