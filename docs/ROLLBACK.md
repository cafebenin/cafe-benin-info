# Procédure de retour arrière (Rollback) — Café Bénin Info

## Option 1 — Rollback instantané Cloudflare Pages (recommandée en urgence)

1. Ouvrir `Cloudflare Dashboard → Workers & Pages → cafe-benin → Deployments`.
2. Identifier le dernier déploiement stable connu (lié à un commit validé).
3. Cliquer sur **⋯ → Rollback to this deployment**.
4. Vérifier immédiatement :
   - `curl -sI https://cafe-benin.pages.dev/` → `HTTP 200`
   - `curl -s https://cafe-benin.pages.dev/sw.js | head -n 5` → version attendue
   - `npm run health`

## Option 2 — Rollback propre par Git (recommandée pour la traçabilité)

Ne jamais utiliser `git push --force` sur `main`.

```bash
git checkout main
git pull origin main
git revert <SHA_DU_COMMIT_DEFAILLANT>
git push origin main
```

Le workflow `.github/workflows/validate.yml` revalidera le code et redéploiera automatiquement le site si les secrets Cloudflare sont configurés.

## Attention au cache PWA

Si un déploiement défectueux a déjà été mis en cache par le service worker des visiteurs, incrémenter le numéro de version `SHELL_CACHE` / `RUNTIME_CACHE` dans `sw.js` (et les assertions associées dans `tests/accordeons.test.mjs` et `tests/p1p2-corrige-tout.test.mjs`) afin de forcer l'invalidation propre.
