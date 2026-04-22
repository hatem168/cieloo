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

## Fonctionnalités livrées

### Itération 1 (22/04/2026) — MVP
- [x] Login + garde d'auth sur toutes les routes
- [x] Bouton "Enregistrer" explicite sur les 7 fiches admin + toast de confirmation + bouton Annuler
- [x] Récapitulatif structuré : modules / users / POS avec sous-lignes indentées, Formation Back/Front Office distinctes
- [x] Arborescence totaux : Installation + Formation → Back/Front Office → Total Général
- [x] Wizard Prospect 4 étapes avec stepper animé
- [x] Pro Forma imprimable (window.print → Save as PDF)
- [x] Double devise EUR/TND (taux configurable)
- [x] TVA, remises globales, 6 modules essentiels

### Itération 2 (22/04/2026) — Refonte calculs
- [x] **Remise par ligne** (% OU montant fixe, mutuellement exclusifs) sur :
   - chaque module business activé
   - la ligne utilisateurs supplémentaires
   - chaque instance POS
- [x] **Multi-enseignes POS** : le module POS est maintenant un tableau d'instances
   - Chaque instance = 1 enseigne avec nom (ex : "Carrefour Tunis"), nb caisses, remise propre
   - Back-office POS dédié par enseigne
   - Formation POS (Front Office) visible si ≥ 1 instance POS
- [x] **Tableau récapitulatif à 6 colonnes** : `Libellé · Qté · PU(€) · Remise · Équiv.(TND) · Total HT`
- [x] Sous-lignes avec suffixe d'enseigne : "Caisses supplémentaires — Carrefour Tunis", "Remise POS — Carrefour Sfax"
- [x] Cumul : remises ligne + remise globale sur abonnement
- [x] Migration legacy v7 → v8 automatique au premier chargement

### Itération 3 (22/04/2026) — Tarification flexible + POS structuré
- [x] **Prix forçable par module** : chaque module actif a son propre `price` (input) — prend le pas sur le `pModule` global par défaut
- [x] **1 utilisateur Back-office inclus par module** (affiché en badge vert, non facturé)
- [x] **Utilisateurs supplémentaires par module** (plus de compteur global) — chaque module a son `extraUsers` facturé à `pUser` € / utilisateur
- [x] **POS Caisse Principale verrouillée (qty=1)** + **Caisses supplémentaires** (input libre) — champ `pos-caisse-principale-{idx}` en readonly, `pos-caisses-sup-{idx}` éditable
- [x] Badge "1 administrateur POS inclus" par instance POS
- [x] Migration auto `localStorage v8 → v9` : `caisses` → `caissesSup = max(0, caisses-1)`, `users.count` global → distribué au premier module actif
- [x] Récapitulatif mis à jour : sous-lignes "Utilisateurs supp. — {Module}" par module, ligne principale POS renommée "Module POS — {enseigne} — Caisse principale"

### Itération 4 (22/04/2026) — Flexibilité tarifaire maximale + Clause légale + Observations
- [x] **Prix forçable par ligne** (4 lignes désormais ajustables individuellement) :
   - Module : `mod-price-{id}` (default pModule)
   - Users supp par module : `mod-user-price-{id}` (default pUser)
   - POS Caisse Principale : `pos-main-price-{idx}` (default pCaisse1)
   - POS Caisses supp : `pos-sup-price-{idx}` (default pCaisseN)
- [x] **Remises bidirectionnelles %/€** (`<RemisePair />`) sur CHAQUE ligne : saisir 10% sur 60€ affiche "6€" calculé ; saisir 5€ affiche "8.33%" calculé. Vérifié arithmétiquement par l'agent de test.
- [x] **Clause contractuelle 36 mois** (constante `LEGAL_CLAUSE`) affichée dans un encadré sur tous les Pro Forma + mention manuscrite "Lu et approuvé — Bon pour commande ferme et irrévocable pour 36 mois"
- [x] **Zone Observations** (`contrat-observations-input`, textarea multi-lignes) dans Contrat & Offre, affichée en bas du Pro Forma (encadré ambre) uniquement si non vide
- [x] Migration auto `localStorage v9 → v10` : `posInstances[i].remisePct/Amt` → `mainRemisePct/mainRemiseAmt`
- [x] Colonne Remise du récapitulatif remplie directement par ligne (plus de sous-ligne séparée "Remise POS — enseigne")

### Itération 5 (22/04/2026) — POS en 3 redevances distinctes + Sélecteur Mono/Multi-devise
- [x] **POS décomposé en 3 redevances par enseigne** (Module POS Back-Office, Caisse Principale Front-Office, Caisses supplémentaires) — chaque ligne avec prix forçable + remise %/€ bidirectionnelle
- [x] Nouveau prix par défaut `pPosBackOffice` (40 €) dans la Grille tarifaire
- [x] **Sélecteur Mono / Multi-devise** dans Devises (`display-mode-mono` / `display-mode-multi`)
   - Multi : EUR + équivalent TND (taux configurable)
   - Mono : EUR uniquement (masque la colonne TND, le taux de change et le suffixe `(xxx TND)` dans l'arborescence des totaux et le grand total)
- [x] Migration auto `v10 → v11` : defaults `backOfficePrice`, `mainPrice` appliqués depuis les anciens états

### Tests
- Itération 5 : 34/34 assertions OK (100% après fix d'un bug mineur détecté par l'agent de test) — [iteration_5.json](/app/test_reports/iteration_5.json)

## Backlog / Améliorations à venir (confirmé par utilisateur)
- **Historique Multi-devis** : liste des offres par client, sélecteur, recherche (nécessite backend FastAPI + MongoDB)
- **Duplication d'une offre existante** : créer une nouvelle fiche pré-remplie à partir d'une existante
- **Export PDF natif** via `jsPDF` + `html2canvas` pour un meilleur contrôle typographique (remplacement de `window.print()`)
- **Lien de partage sécurisé** : URL publique read-only avec token, consultation et signature en ligne par le prospect (nécessite backend)
- **Envoi par email du Pro Forma** (intégration Resend ou SendGrid — fournisseur à choisir plus tard)

## Notes techniques importantes
- Storage key : `cieloo_v8` (migration auto depuis `cieloo_v7`)
- Remise : `applyRemise(brut, pct, amt)` — montant fixe prioritaire si > 0, sinon %
- Multi-enseignes POS : chaque instance a un `id` stable (uuid), name, caisses, remisePct, remiseAmt
