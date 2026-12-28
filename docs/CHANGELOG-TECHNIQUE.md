# Journal technique des modifications

## 2026-12-28 — Audit CI/CD, PWA, sécurité & documentation (v138)

Branche : `fix/ci-cd-pwa-docs-audit-20261228` (basée sur `main` / commit `c44306b699b39e0f55cf85b0e3e224da1e4bab51`).

- **`sw.js`** : suppression de 6 entrées `shellFiles` absentes sur `main` (`site-search.js?v=4`, `home-navigation.js`, `illustrations-motion.css?v=1`, `illustrations-motion.js?v=1`, `img/tasse-vapeur-affiche.webp`, `illustrations-plus.css?v=20261220`) non référencées par les pages HTML ; passage du cache `v137` → **`v138`**.
- **`scripts/check-pwa.mjs`** : ajout d'une vérification automatique garantissant que chaque fichier local listé dans `shellFiles` existe sur le disque.
- **`tests/accordeons.test.mjs` & `tests/p1p2-corrige-tout.test.mjs`** : alignement des assertions de cache PWA sur `v138`.
- **`.github/workflows/`** : suppression du doublon `pages-deploy.yml` ; mise à jour de `validate.yml` avec un job `deploy-cloudflare-pages` conditionné aux secrets `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`, préparation d'un répertoire `dist/` propre (excluant `edgeone.json`, `vercel.json`, `package.json`, `.env*`, etc.) et vérification HTTP/SW post-déploiement dynamique.
- **Documentation** : création/mise à jour de `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/SECURITY.md`, `docs/BACKUP-RESTORE.md`, `docs/ROLLBACK.md`, `docs/OPERATIONS.md`, `docs/CHANGELOG-TECHNIQUE.md`.

## 2026-12-28 — PR #26 (`c44306b699b39e0f55cf85b0e3e224da1e4bab51`)

- Retrait de l'API EdgeOne inactive, de `blob-features.js` et de `moderation/`.
- Restauration d'assets CSS/JS/SVG/CSV/JSON et corrections d'accordéons.
- Harmonisation RGPD/confidentialité et passage du service worker à `v137`.
