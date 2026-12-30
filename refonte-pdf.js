"use strict";
/* Café Bénin refonte PDF : orientation seulement, aucune collecte. */
(() => {
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a[href]').forEach(a => {
    const target = (a.getAttribute('href') || '').split('#')[0].split('/').pop();
    if (target && target === here) a.setAttribute('aria-current', 'page');
  });
})();
