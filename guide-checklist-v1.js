/* Enregistre localement les cases cochées ; aucune donnée n'est transmise. */
(() => {
  'use strict';
  document.querySelectorAll('[data-cb-guide-key]').forEach(section => {
    const key = section.dataset.cbGuideKey;
    if (!key) return;
    const storageKey = 'cb-guide-checklist:' + key;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { saved = {}; }
    const items = [...section.querySelectorAll('[data-cb-guide-item]')];
    items.forEach(input => {
      const id = input.dataset.cbGuideItem;
      input.checked = Boolean(saved[id]);
      input.addEventListener('change', () => {
        saved[id] = input.checked;
        try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
      });
    });
    const printButton = section.querySelector('[data-cb-print="guide"]');
    if (printButton) {
      printButton.hidden = false;
      printButton.addEventListener('click', () => {
        const previous = document.title;
        document.title = 'Liste de vérification — ' + key;
        window.print();
        document.title = previous;
      });
    }
  });
})();
