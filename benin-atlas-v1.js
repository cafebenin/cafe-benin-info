/* Contrôles accessibles des couches de l'atlas territorial intégré. */
(() => {
  'use strict';
  const root = document.querySelector('#atlas-territorial');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[data-mode]')];
  if (!tabs.length) return;
  const setMode = mode => {
    root.dataset.activeLayer = mode;
    tabs.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  };
  tabs.forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  const initial = tabs.find(button => button.getAttribute('aria-pressed') === 'true') || tabs[0];
  tabs.forEach(button => { button.hidden = false; });
  setMode(initial.dataset.mode);
})();
