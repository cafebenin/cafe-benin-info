---
name: Café Bénin
colors:
  primary: "#24473a"
  espresso: "#1b130e"
  cream: "#f9f4ea"
  paper: "#fffbf3"
  surface: "#fffdf8"
  text: "#221912"
  text-secondary: "#cdbfae"
  green-focus: "#1f5a45"
  gold: "#d9a566"
  gold-deep: "#b9884a"
  clay: "#9c4f27"
  line: "#e3d6c1"
  on-accent: "#fffaf2"
  on-dark: "#f6eee2"
typography:
  display:
    fontFamily: Cormorant Garamond
    fontSize: 34px
    fontWeight: "600"
    lineHeight: 40px
    letterSpacing: -0.01em
  headline:
    fontFamily: Cormorant Garamond
    fontSize: 26px
    fontWeight: "600"
    lineHeight: 32px
  title:
    fontFamily: DM Sans
    fontSize: 22px
    fontWeight: "600"
    lineHeight: 28px
  body:
    fontFamily: DM Sans
    fontSize: 17px
    fontWeight: "400"
    lineHeight: 27px
  body-sm:
    fontFamily: DM Sans
    fontSize: 15px
    fontWeight: "400"
    lineHeight: 24px
  label:
    fontFamily: DM Sans
    fontSize: 13px
    fontWeight: "600"
    lineHeight: 18px
    letterSpacing: 0.01em
rounded:
  sm: 8px
  md: 12px
  DEFAULT: 18px
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
components:
  page:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.DEFAULT}"
    padding: "{spacing.sm}"
  button-primary-hover:
    backgroundColor: "{colors.green-focus}"
    textColor: "{colors.on-accent}"
  button-secondary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.espresso}"
    typography: "{typography.label}"
    rounded: "{rounded.DEFAULT}"
    padding: "{spacing.sm}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.DEFAULT}"
    padding: "{spacing.md}"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  badge:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.espresso}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-hover:
    backgroundColor: "{colors.gold-deep}"
    textColor: "{colors.espresso}"
  link-accent:
    textColor: "{colors.clay}"
    typography: "{typography.body}"
  divider:
    backgroundColor: "{colors.line}"
    height: 1px
  caption:
    textColor: "{colors.text-secondary}"
    typography: "{typography.body-sm}"
  footer:
    backgroundColor: "{colors.espresso}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-sm}"
    padding: "{spacing.lg}"
---

## Overview

Café Bénin est un site éditorial et chaleureux consacré au café du Bénin : terroir, recettes, santé, dictionnaire illustré. L'identité visuelle évoque une torréfaction artisanale premium : tons crème et espresso, vert forêt profond, doré torréfié. L'ambiance est celle d'un carnet de dégustation haut de gamme, pas d'un site marchand.

## Colors

La palette repose sur le trio crème, espresso, vert forêt, rehaussé d'un doré torréfié.

- **Cream (#f9f4ea) et Paper (#fffbf3) :** fonds principaux, doux et chauds, jamais de blanc pur agressif.
- **Espresso (#1b130e) :** textes forts, pieds de page, surfaces sombres du mode nuit.
- **Primary, vert forêt (#24473a) :** couleur d'action principale (boutons, liens importants, focus #1f5a45).
- **Gold (#d9a566) et Gold deep (#b9884a) :** accents, badges, soulignés, détails premium.
- **Clay (#9c4f27) :** accent secondaire chaud, à utiliser avec parcimonie.
- **Line (#e3d6c1) :** bordures discrètes sur fond clair.

Le site a un mode sombre : fond espresso (#17110d/#1e1814), texte crème (#f6eee2), mêmes accents vert et doré éclaircis. Ne jamais introduire de bleu, violet ou néon : cela casserait l'identité torréfaction.

## Typography

Deux familles seulement : **Cormorant Garamond** (titres, affichage éditorial) et **DM Sans** (texte courant, interface).

- **Titres :** Cormorant Garamond, graisse 600, pour l'élégance éditoriale.
- **Corps :** DM Sans 17px, interligne généreux (27px), largeur de lecture confortable.
- **Labels et boutons :** DM Sans 13px semi-bold.
- Pas de troisième police, pas de monospace : les chiffres restent en DM Sans.

## Layout & Spacing

- **Rythme de 8px** strict (xs 4, sm 12, md 24, lg 40, xl 64).
- **Contenu centré**, largeur maximale d'environ 1180px.
- Beaucoup d'espace blanc crème entre les sections ; jamais de blocs collés.

## Elevation & Depth

- Profondeur légère : cartes sur surface #fffdf8 au-dessus du fond crème, séparées par la bordure #e3d6c1 plutôt que par des ombres lourdes.
- Ombres éventuelles très diffuses, teintées espresso, jamais gris pur.

## Shapes

Langage arrondi et généreux, cohérent avec la chaleur artisanale.

- **Rayon principal : 18px** (cartes, boutons, panneaux).
- Badges en pill (9999px). Champs de formulaire en 12px.

## Components

### Buttons & Inputs

Bouton principal vert forêt avec texte crème, survol vert focus. Bouton secondaire doré avec texte espresso. Champs sur fond paper, bordure line, rayon 12px.

### Cards

Cartes crème à rayon 18px, padding 24px, titre en Cormorant Garamond. Jamais de carte blanche pure sur fond blanc pur.

## Do's and Don'ts

- **Do :** crème, espresso, vert forêt, doré ; Cormorant Garamond pour les titres ; rayons 18px ; icônes dessinées chaleureuses.
- **Don't :** bleu/violet corporate, néons, ombres dures, texte en capitales espacées, plus de deux polices.

## Accueil en 8 blocs (6 décembre 2026)
1. Héros. 2. Explorer par chapitre. 3. Six façons d'entrer. 4. **Trois parcours de lecture** (A, B, C, liens vers les pages existantes). 5. **L'atlas en repères** (10 chapitres, 310 termes, 6 portes, compteurs animés ; ce sont des repères de contenu, pas des statistiques de visite). 6. **Comment lire cette encyclopédie** (sources, manques dits, limites visibles). 7. Aller plus loin. 8. CaféBot local.
- Cartes : rayon 14 px, bande or et vert en haut, pastille numérotée verte (#24473a), survol relevé.
- Aucun chiffre inventé ; aucun contenu commercial ; pas de prénom, ville, photo ni adresse.

## Accessibilité (règles)
- Cibles tactiles d'au moins 44 px, focus visible, contraste AA.
- `prefers-reduced-motion` coupe compteurs et survols animés ; les valeurs finales sont dans le HTML (lisibles sans JavaScript).
- Chaque section de la page d'accueil a un titre h2 relié par `aria-labelledby`.


## Direction artistique « La Traversée du grain » (2026-12-12)

Couche additive portée par `da-traversee.css` et `da-traversee.js`, pensée pour être réversible : elle habille l’existant sans remplacer les fichiers historiques.

- **Concept** : le sillon d’un grain de Robusta en coupe devient rivière (Ouémé), route, courbe de torréfaction, vapeur. Ligne signature SVG animée au scroll.
- **Palette** : papier de coton `#FBF6EC`, sable `#F3E7D3`, encre café `#1D120B`, latérite `#9C3A17`, cerise Robusta `#B3232A`, ocre `#C97B1E`, feuille `#2F5D3A`, nuit de torréfaction `#17100C` (mode sombre, latérite éclaircie `#E08A5A`).
- **Typographie** : Cormorant Garamond (titres, déjà auto-hébergée), DM Sans (texte, déjà auto-hébergée), pile mono système pour étiquettes et chiffres. Aucune police supplémentaire chargée.
- **Mouvement** : dessin du sillon et des courbes, compteurs uniques, révélations douces ; `prefers-reduced-motion` et interrupteur « Réduire les animations » respectés.
- **Accessibilité** : focus visible, cibles ≥ 44 px, noms accessibles explicites, consentement compact non bloquant, mobile d’abord sans débordement horizontal.
- **Contenu** : aucune fonctionnalité supprimée ; nouvelle série « Les compagnons du café » (`compagnons-du-cafe.html`), tradition distinguée de la preuve, doses de dégustation.
