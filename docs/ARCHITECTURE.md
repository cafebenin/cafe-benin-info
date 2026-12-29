# Architecture technique — Café Bénin Info

## Vue d'ensemble

Café Bénin Info (`cafebenin/cafe-benin-info`) est une plateforme documentaire statique francophone et anglophone (87 pages HTML principales, 204 assets contrôlés, ~8,5 Mo d'assets) sans base de données ni serveur applicatif actif.

```text
GitHub (main)
   |
   v
GitHub Actions (.github/workflows/validate.yml)
   |-- npm ci --ignore-scripts
   |-- npm run verify (validate, tests, assets, size, a11y, seo, security, site, pwa, links)
   v
Cloudflare Pages (projet : cafe-benin)
   |-- Publication propre (dist/ excluant configs internes)
   |-- En-têtes HTTP (_headers) & redirections (_redirects)
   v
https://cafe-benin.pages.dev/
```

## Composants clés

- **Pages statiques** : fichiers HTML à la racine (point d'entrée `index.html`, erreur `404.html`, chapitres FR/EN, dossier Bénin, observatoire, dictionnaire, outils, pages légales).
- **Styles et polices** : feuilles CSS locales (`styles.css`, `theme.css`, `menu.css`, `restructure.css`, `accordeons.css`, etc.) et polices auto-hébergées dans `fonts/` (`dm-sans-*.woff2`, `cormorant-garamond-*.woff2`).
- **JavaScript client** : runtime autonome sans framework lourd (`app.js`, `dictionary-v4.js`, `local-assistant.js`, `tools.js`, `menu.js`, `accordeons.js`, `observatoire.js`).
- **Données** : fichiers CSV/JSON statiques dans `data/`.
- **PWA** : manifeste `site.webmanifest` et service worker `sw.js` (`cafe-benin-shell-v138` / `cafe-benin-runtime-v138`).
- **Mesure d'audience** : GoatCounter et Umami (sans cookie), chargés uniquement après consentement explicite et dans le respect de DNT/GPC.

## Composants retirés ou non applicables

- **Tencent Cloud EdgeOne** : API de compteurs/votes/avis/signalements et interface `moderation/` supprimées (PR #26, commit `c44306b`).
- **Vercel** : ancien hébergement remplacé par Cloudflare Pages ; `vercel.json` redirige vers `https://cafe-benin.pages.dev/`.
- **Cloudflare D1 / Time Travel** : **non applicable**. Aucune base SQL ni binding Worker n'est utilisé par le site.
- **Déploiement Tencent COS** : `.github/workflows/deploy-tencent-cos.yml` conservé en manuel uniquement (abandonné).
