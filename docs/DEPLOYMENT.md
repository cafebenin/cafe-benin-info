# Déploiement & CI/CD — Café Bénin Info

## Stratégie retenue : un seul pipeline actif

Pour éviter deux systèmes concurrents de publication automatique, choisissez **une seule** méthode :

1. **Recommandée (GitHub Actions → Cloudflare Pages via Wrangler)** — déjà prête dans `.github/workflows/validate.yml` :
   - Sur `pull_request` vers `main` : exécute `npm ci --ignore-scripts` et `npm run verify` uniquement (aucun déploiement).
   - Sur `push` vers `main` : exécute la validation, puis prépare un dossier `dist/` propre (en excluant `edgeone.json`, `vercel.json`, `package.json`, `package-lock.json`, `.env*`, `scripts/`, `tests/`, `docs/`, `api/`, `artifacts/`), déploie via `cloudflare/wrangler-action@v3` et vérifie la production (HTTP 200, version `sw.js`, 404 sur les fichiers exclus/supprimés).
   - **Secrets GitHub requis** (`Settings → Secrets and variables → Actions`) :
     - `CLOUDFLARE_API_TOKEN` (permission minimale : `Cloudflare Pages: Edit`)
     - `CLOUDFLARE_ACCOUNT_ID`
2. **Alternative (intégration Git native Cloudflare Pages)** :
   - Connecter `cafebenin/cafe-benin-info` (branche `main`) dans `Cloudflare Dashboard → Workers & Pages → cafe-benin`.
   - Ne pas renseigner les secrets `CLOUDFLARE_*` dans GitHub Actions (le job `deploy-cloudflare-pages` s'ignorerait automatiquement).
   - **Attention** : le script `npm run build` ne génère pas de dossier `dist/`. En mode natif sans script de copie, le répertoire de sortie attendu est `.` (racine) — les fichiers `edgeone.json`, `vercel.json`, `package.json` et `.env.example` resteraient alors servis en HTTP 200 sauf blocage explicite.

## Contrôles post-déploiement

```bash
curl -sI https://cafe-benin.pages.dev/
curl -s https://cafe-benin.pages.dev/sw.js | head -n 5
npm run health
```

Vérifier :
- `HTTP 200` sur `/` et `site.webmanifest`, `robots.txt`, `sitemap.xml`.
- Version `SHELL_CACHE` identique à `sw.js` sur `main`.
- `HTTP 404` sur `/moderation/`, `/blob-features.js`, `/edgeone.json`, `/vercel.json`, `/package.json`, `/.env.example`.

## Réglages GitHub recommandés

- Protéger la branche `main` : Pull Request obligatoire, check `Validation qualité & sécurité` requis, interdire force push et suppression.
- Mettre à jour `homepage` du dépôt vers `https://cafe-benin.pages.dev/`.
