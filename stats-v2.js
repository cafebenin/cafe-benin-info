(() => {
  'use strict';
  // Mesure d'audience GoatCounter et Umami (sans cookie), chargée seulement après un « Autoriser la mesure » explicite.
  // Sans choix, après un refus ou avec Do Not Track / Global Privacy Control : aucune requête.
  const KEY = 'cb-cookie-choice-v1';
  const allowed = () => {
    try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!c || c.analytics !== true) return false; } catch (e) { return false; }
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true) return false;
    return !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  };
  let loaded = false;
  const load = () => {
    if (loaded || !allowed()) return;
    loaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://cafe-benin.goatcounter.com/count');
    document.head.appendChild(s);
    const u = document.createElement('script');
    u.defer = true;
    u.src = 'https://cloud.umami.is/script.js';
    u.setAttribute('data-website-id', 'd1efff85-7bcd-4493-875b-ecb80fc78023');
    u.setAttribute('data-domains', 'cafe-benin.pages.dev');
    u.setAttribute('data-do-not-track', 'true');
    document.head.appendChild(u);
    const b=document.createElement('script');b.defer=true;b.src='blob-features.js?v=2';document.head.appendChild(b);
  };
  window.cbLoadStats = load;
  load();
})();
// Compteur de vues chargé uniquement après consentement, dans load().
// Animations décoratives (désactivées si « réduire les animations »).
(() => { const s = document.createElement('script'); s.defer = true; s.src = 'animations.js?v=1'; document.head.appendChild(s); })();
