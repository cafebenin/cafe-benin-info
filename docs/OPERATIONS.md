# Exploitation et publication — Café Bénin Info

## Source de vérité et hébergement

La branche `main` du dépôt `cafebenin/cafe-benin-info` est la source de vérité. Le site officiel est servi par Cloudflare Pages : https://cafe-benin.pages.dev/.

Le site est statique (HTML, CSS, JS client, données CSV/JSON, PWA). Les compteurs, votes, avis, signalements et leur interface de modération EdgeOne ont été désactivés et supprimés. Aucune base Cloudflare D1 n'est utilisée (`Time Travel` non applicable). GoatCounter et Umami (sans cookie) sont chargés uniquement après consentement explicite et sous réserve de DNT/GPC.

## Commandes de contrôle

| Commande | Rôle |
| :--- | :--- |
| `npm ci --ignore-scripts` | Installe les dépendances verrouillées sans exécuter de scripts de paquet. |
| `npm run verify` | Exécute `validate`, `test`, `check:assets`, `check:size`, `check:a11y`, `check:seo`, `check:security`, `check:site`, `check:pwa` (incluant la présence disque de chaque entrée `sw.js` `shellFiles`) et `check:links`. |
| `npm run check:links:external` | Vérifie les liens externes (exécuté par `watch.yml`). |
| `npm run health` | Contrôle l'URL publique, les ancres, les scripts, le manifeste, `robots.txt`, `sitemap.xml` et les images clés. |

## Publication et sécurité

- Un seul workflow CI/CD actif : `.github/workflows/validate.yml` (l'ancien doublon `pages-deploy.yml` a été retiré).
- Les en-têtes HTTP sont définis dans `_headers` (voir `docs/SECURITY.md`).
- Le déploiement `dist/` exclut les fichiers techniques (`edgeone.json`, `vercel.json`, `package.json`, `.env*`, `scripts/`, `tests/`, `docs/`, `api/`, `artifacts/`).

## PWA et service worker

- Version courante : `cafe-benin-shell-v138` / `cafe-benin-runtime-v138` (`sw.js`).
- `scripts/check-pwa.mjs` bloque désormais toute fusion si un fichier référencé dans `shellFiles` est absent du dépôt.
