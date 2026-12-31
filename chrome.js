/* Café Bénin — ossature commune : thème, menu mobile et recherche sur les pages qui ne chargent pas app.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  const store = {
    get(k, d = null) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* stockage indisponible */ } }
  };
  const theme = store.get('cb-theme');
  if (theme) root.dataset.theme = theme;

  const toggle = document.querySelector('#theme-toggle');
  const apply = next => {
    root.dataset.theme = next;
    store.set('cb-theme', next);
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(next === 'dark'));
      const label = toggle.querySelector('.theme-toggle-label');
      if (label) label.textContent = next === 'dark' ? 'Clair' : 'Thème';
    }
  };
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    toggle.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  }

  const menu = document.querySelector('#mobile-nav');
  const trigger = document.querySelector('#nav-toggle');
  if (menu && trigger) {
    const set = open => {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      trigger.setAttribute('aria-expanded', String(open));
      trigger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      document.body.classList.toggle('menu-open', open);
    };
    trigger.addEventListener('click', () => set(!menu.classList.contains('open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  const searchBtn = document.querySelector('#search-open');
  const modal = document.querySelector('#search-modal');
  if (searchBtn && modal) {
    const close = () => { modal.hidden = true; searchBtn.setAttribute('aria-expanded', 'false'); };
    searchBtn.addEventListener('click', () => {
      modal.hidden = false;
      searchBtn.setAttribute('aria-expanded', 'true');
      modal.querySelector('input')?.focus();
    });
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
})();
