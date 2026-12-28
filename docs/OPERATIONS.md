# Exploitation et publication

## Source de vérité et hébergement

La branche `main` du dépôt `cafebenin/cafe-benin-info` est la source de vérité du code. Le site officiel est servi par Cloudflare Pages : https://cafe-benin.pages.dev/. Tencent Cloud EdgeOne est une infrastructure historique et ne doit plus être utilisée par le site ni par une API applicative.

Le site est principalement statique : HTML, CSS et JavaScript exécutés dans le navigateur. Les compteurs de pages, votes, avis, signalements et leur interface de modération ne sont pas actifs en production. Aucune API de stockage EdgeOne ne doit être appelée. GoatCounter et Umami sont les seuls outils de mesure d’audience prévus, chargés uniquement après consentement explicite et sous réserve des préférences DNT/GPC.

## Contrôles qualité

| Commande | Rôle |
|---|---|
| `npm ci --ignore-scripts` | Installe les dépendances verrouillées sans scripts de paquet. |
| `npm run verify` | Exécute la validation, les tests, les contrôles d’assets, taille, accessibilité, SEO, sécurité, PWA et liens internes. |
| `npm run check:links:external` | Vérifie les références externes avec le réseau ; toute indisponibilité temporaire doit être revérifiée. |
| `npm run health` | Vérifie l’URL publique, les ancres, scripts, manifeste, robots, sitemap et images-clés. |

Le contrôle des liens externes et la santé publique sont des opérations distinctes du déploiement. Un résultat de validation locale ne prouve pas à lui seul que le déploiement Cloudflare est terminé.

## Publication

La production est Cloudflare Pages à l’adresse `https://cafe-benin.pages.dev/`. Le mécanisme de publication est configuré dans le projet Cloudflare Pages ; vérifier le commit déployé et les journaux de build dans le tableau de bord Cloudflare après chaque publication. Ne pas publier directement une branche d’audit sans validation des tests et inspection du diff.

## Sécurité et données

Les en-têtes HTTP sont définis dans `_headers`. La CSP contient encore `'unsafe-inline'` pour les scripts, car le site comporte des scripts inline historiques : ne pas retirer cette directive sans migrer ces scripts vers des fichiers externes ou des hashes/nonces et vérifier le rendu complet.

Aucune clé API ni aucun secret ne doit être ajouté au dépôt. Aucune donnée visiteur ne doit être enregistrée dans une API EdgeOne. Avant toute réactivation de votes, avis, signalements ou compteurs côté serveur, concevoir une nouvelle API, choisir le stockage, définir les règles de minimisation, limitation, conservation, suppression et modération, puis réaliser les tests de sécurité et mettre à jour les pages de confidentialité avant mise en production.

## PWA et mode hors ligne

Le service worker `sw.js` met en cache les ressources statiques et les pages visitées/préchargées selon sa configuration. Vérifier la version réellement servie par Cloudflare Pages après déploiement. Le dépôt et la production doivent être synchronisés ; une version de service worker différente entre source et production doit être expliquée par le commit exact déployé.

Les tests hors ligne doivent être réalisés dans un navigateur réel, après une première visite en ligne, puis après activation du mode avion. Vérifier également la mise à jour du cache après une nouvelle publication.
