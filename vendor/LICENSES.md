# Bibliothèques auto-hébergées (aucun CDN)

Ajoutées le 2026-12-16, couche motion additive, accueil uniquement.

| Fichier | Version | Licence | Chargement |
|---|---|---|---|
| `gsap.min.js` | GSAP 3.13.0 | Licence standard « no charge » GreenSock : https://gsap.com/standard-license | différé (`defer`), accueil |
| `ScrollTrigger.min.js` | GSAP 3.13.0 | idem | différé (`defer`), accueil |
| `three.module.min.js` | three.js 0.180.0 | MIT (en-tête du fichier) | uniquement sur clic « Voir le grain en 3D » |
| `three.core.min.js` | three.js 0.180.0 | MIT (en-tête du fichier) | importé par le module ci-dessus, sur clic |

Poids gzip mesurés : GSAP ≈ 28 Ko, ScrollTrigger ≈ 18 Ko (initial, accueil),
three.js ≈ 180 Ko (jamais au chargement initial, opt-in explicite).
