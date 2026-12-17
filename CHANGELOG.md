# Changelog

## 2026-12-12 — Direction artistique « La Traversée du grain » + Les compagnons du café (branche, en attente de relecture)
- Couche DA additive et réversible (`da-traversee.css`, `da-traversee.js`) : palette latérite/cerise/feuille/ocre sur papier de coton, sillon signature animé, compteurs, mode sombre « torréfaction » via le thème existant, réduction des animations.
- Accueil enrichi sans rien supprimer : « Aujourd’hui dans l’atlas », carte interactive du Bénin, observatoire + laboratoire d’extraction en direct, trois portes d’entrée, méthode et confiance. Contenus, identifiants, consentement, mesure d’audience et API stats inchangés.
- Nouvelle page `compagnons-du-cafe.html` : fiches phares café + gingembre et café + chicorée (histoire, goût, science, schémas interactifs, dosages, prudences), curseur de mélange café/chicorée, atlas filtrable de 32 compagnons en 5 familles. Aucune allégation santé inventée.
- Corrections au passage : libellé « Continuer sans mesure d’audience », liens « Tout voir » explicites, textes alternatifs raccourcis, sitemap et service worker mis à jour.

## 2026-12-03 — Retrait de la partie commerciale
- À la demande de l'éditeur : pages Soutenir, Offres et services, Politique de contributions et Professionnels supprimées (redirections 301 vers l'accueil). Bouton Ko-fi retiré de toutes les pages, du pied de page, du sitemap et de la recherche. Textes juridiques mis à jour. Contenu encyclopédique inchangé.

## 2026-12-02 — Mesure d'audience Umami (facultative)
- Umami (sans cookie, données dans l'Union européenne) s'ajoute à GoatCounter. Même règle : rien n'est chargé sans « Autoriser la mesure », ni avec « Ne pas me suivre ». Politique de confidentialité, bandeau et en-têtes de sécurité mis à jour.

## 2026-12-02 — Audit fusionné : corrections vérifiées
- projet-cotonou : désindexé (noindex), retiré du sitemap, balises og/twitter alignées ; contrôles ajoutés aux scripts de vérification.
- Confidentialité : état actuel daté du 2 décembre 2026 ; les questions CaféBot conservées par Web3Forms sont supprimées manuellement.
- Santé et filière : renvois OMS/EFSA et note de réconciliation USDA/OIC. Pages anglaises : og:locale corrigé. Aucune entrée supprimée.

## 2026-12-02 — Audit Mistral : vérifications et ajouts
- Sitemap contrôlé : les 51 URL sont valides, aucune n'est cassée par un retour à la ligne (mentions-legales et chapitre-extraction-en répondent en 200). Rien à corriger.
- Page anglaise : la phrase « les chapitres liés restent en français » était obsolète — neuf chapitres ont une version anglaise ; la page les liste et les relie désormais.
- Observatoire : la série béninoise FAOSTAT (2021-2024, drapeau E) est téléchargeable en CSV ; l'étape suivante est documentée (demande de la série café nationale à la DSA et à l'INStaD).

## 2026-12-01 — Lien unique, corrections d'audit et fiabilité
- Adresse officielle unique : https://cafe-benin.pages.dev/ (Cloudflare Pages). README et DEPLOYMENT_STATUS alignés ; l'ancienne adresse Vercel redirige en permanence ; la copie Tencent EdgeOne est décrite comme historique, plus présentée comme officielle.
- 23 liens GitHub corrigés (github.com/cafebenin/cafe-benin-info) ; LinkedIn retiré de la Biographie, remplacé par TikTok @cafedubenin, ajouté aussi en pied de page et dans la section Contribuer.
- CaféBot : l'anti-spam ne bloque plus un envoi rapide légitime (attente automatique de 1,2 s au lieu d'un message d'erreur) et le champ piège est vidé dès qu'un champ visible est touché (autoremplissage mobile). Envoi réel testé bout en bout.
- Dictionnaire : 125 fiches sans source affichent « Source à retrouver », les 95 fiches partielles affichent leur niveau réel ; aucune entrée supprimée (310 au total).
- Dictionnaire : lots de fiches sourcées (Dégustation WCR/SCA, Qualité SCA/ISO 4072, Torréfaction, Méthodologie CDC/Cochrane/OCEBM/NAS) portant le total à 185 fiches avec sources.
- Recettes : annonce corrigée de « 8 fiches » à « 5 fiches », conformément au contenu réel.
- Workflow Tencent COS passé en manuel (déploiement abandonné, secrets absents) ; plus d'échec à chaque push.
- claims.json : la source FAOSTAT (55,13 t, drapeau E) documente désormais l'absence d'empreinte sha256 et d'archive (fichier interactif non figé).
- Correctif menu mobile : panneau fonctionnel de 980 à 1279 px (iPad paysage).

## 2026-11-30 — Pages de transparence et CaféBot
- Nouvelles pages : Soutenir, Offres, Registre des données, Politique de contributions, Réutilisation des données, Propriété intellectuelle, Conservation et sécurité.
- Registre de traitements, checklist sécurité et rapport de conformité dans docs/ ; registre de données en JSON.
- CaféBot : envoi volontaire d'une question à l'équipe via Web3Forms (consentement explicite, sections Confidentialité et RGPD).
- Animations : cascade douce, sorties 150 ms, mouvement réduit respecté ; bannière Hico ; prénom de l'éditeur remplacé par « l'équipe Café Bénin » sur les pages du site.
- Recettes enrichies ; pages debuter, questions, nouveautes, biographie, preuves, benin-en et tools-en retravaillées.


## 2026-11-09 - Encyclopédie de référence
- Page À propos premium avec signature claire de l’éditeur
- Explorer enrichi : 10 chapitres détaillés avec descriptions approfondies et liens directs
- Structure encyclopédique renforcée, français soutenu, tout cliquable
- Images premium générées (portrait, anatomie de la cerise, chaîne de valeur)
- Site positionné comme source d’information complète et méthodique sur le café

## Optimisations précédentes
- Fluidité, interactivité et compatibilité multi-plateformes
- Lien gratuit maintenu
