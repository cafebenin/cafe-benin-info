# Sécurité et confidentialité — Café Bénin Info

## État de production vérifié

Café Bénin Info est un site statique servi par Cloudflare Pages (`https://cafe-benin.pages.dev/`). Aucun compte visiteur, cookie applicatif, base de données SQL (D1) ni API de stockage EdgeOne n'est actif.

| Surface | Mesure active |
| :--- | :--- |
| Transport | HTTPS obligatoire + `Strict-Transport-Security: max-age=31536000; includeSubDomains` |
| En-têtes HTTP (`_headers`) | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, `frame-ancestors 'none'` |
| Content-Security-Policy | `default-src 'self'`, `base-uri 'self'`, `form-action 'self' mailto:`, scripts/polices autorisés explicitement (`gc.zgo.at`, `cloud.umami.is`, Google Fonts). `'unsafe-inline'` reste requis tant que les scripts inline historiques ne sont pas externalisés. |
| Polices | Auto-hébergées dans `fonts/` (`woff2`). |
| Données locales | Thème et préférences enregistrés uniquement dans le navigateur (`localStorage`). |
| Dépendances | `package-lock.json`, `npm ci --ignore-scripts`, `npm run check:security` (`npm audit` 0 vulnérabilité haute/critique). |
| Secrets | Zéro secret dans le dépôt. `.env.example` ne contient que des commentaires. Les jetons Cloudflare doivent résider exclusivement dans les *Repository secrets* GitHub. |

## Exposition de fichiers techniques (corrigée par le packaging `dist/`)

L'audit du 28 décembre 2026 a confirmé que `/edgeone.json`, `/vercel.json`, `/package.json`, `/.env.example`, `/moderation/` et `/blob-features.js` répondaient encore en HTTP 200 sur la production `v136`. Le job `deploy-cloudflare-pages` de `.github/workflows/validate.yml` exclut explicitement tous les fichiers de configuration et d'outillage de `dist/`, puis vérifie qu'ils retournent `404` après publication.

## Gestion d'incident

En cas de divulgation suspectée d'un secret :
1. Révoquer immédiatement le jeton auprès du fournisseur (Cloudflare/GitHub).
2. Ne jamais l'afficher dans une issue, un log ou un rapport.
3. Suivre `docs/ROLLBACK.md` et relancer `npm run check:security`.
