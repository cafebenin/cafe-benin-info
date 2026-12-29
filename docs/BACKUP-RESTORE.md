# Sauvegarde et restauration — Café Bénin Info

## Stratégie de sauvegarde (site 100 % statique)

1. **Code source et historique (GitHub)** : chaque modification passe par une branche et une Pull Request vers `main`. Aucun `push --force` n'est autorisé.
2. **Tags de versions stables** : créer un tag annoté après chaque mise en production vérifiée :
   ```bash
   git tag -a v1.0-YYYYMMDD -m "Version stable vérifiée en production"
   git push origin v1.0-YYYYMMDD
   ```
3. **Sauvegarde hors GitHub** : conserver périodiquement une archive locale vérifiée du dépôt (`git archive --format=tar.gz -o cafe-benin-backup-YYYYMMDD.tar.gz main` + empreinte `sha256sum`).
4. **Historique de déploiement Cloudflare Pages** : Cloudflare conserve les déploiements antérieurs permettant un retour arrière instantané depuis le tableau de bord.

## Cloudflare D1 et Time Travel

**Non applicable.** Aucune base de données Cloudflare D1 ni aucun stockage SQL n'existe dans l'architecture actuelle du site. Aucune base D1 ne doit être créée tant qu'un besoin fonctionnel serveur réel n'est pas validé.

## Restauration

- **Restauration de code** : `git revert <commit>` (sans réécriture d'historique) ou restauration depuis l'archive `tar.gz` après vérification `sha256sum`.
- **Restauration de production** : voir `docs/ROLLBACK.md`.
- **Vérification post-restauration** : exécuter `npm run verify` puis `npm run health` et contrôler la version de `sw.js` sur `https://cafe-benin.pages.dev/sw.js`.
