(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const setFilterUrl = value => {
    const url = new URL(window.location.href);
    if (value === 'all') url.searchParams.delete('theme');
    else url.searchParams.set('theme', value);
    history.replaceState({ theme: value }, '', `${url.pathname}${url.search}${url.hash}`);
  };
  const init = () => {
    if (document.body.dataset.atlasReady === 'true') return;
    document.body.dataset.atlasReady = 'true';
    const progress = $('.atlas-progress');
    const update = () => {
      if (!progress) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${max > 0 ? Math.min(100, scrollY / max * 100) : 0}%`;
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update, { passive: true });
    update();

    const filters = $$('.atlas-filter');
    const chapters = $$('.atlas-chapter');
    const count = $('#atlas-result-count');
    const applyFilter = (value, updateUrl = true) => {
      const valid = ['all', 'vivant', 'transformation', 'tasse', 'societe'];
      if (!valid.includes(value)) value = 'all';
      let visible = 0;
      chapters.forEach(card => {
        const show = value === 'all' || card.dataset.theme === value;
        card.hidden = !show;
        if (show) visible += 1;
      });
      filters.forEach(button => {
        const active = button.dataset.filter === value;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      if (count) count.textContent = `${visible} parcours visible${visible > 1 ? 's' : ''}`;
      if (updateUrl) setFilterUrl(value);
    };
    filters.forEach(button => button.addEventListener('click', () => {
      const value = button.dataset.filter;
      const run = () => applyFilter(value);
      if (document.startViewTransition && !reduced()) document.startViewTransition(run);
      else run();
    }));
    applyFilter(new URLSearchParams(location.search).get('theme') || 'all', false);
    addEventListener('popstate', () => applyFilter(new URLSearchParams(location.search).get('theme') || 'all', false));

    $$('.atlas-index-card').forEach(card => card.addEventListener('click', () => {
      $$('.atlas-index-card').forEach(item => item.classList.remove('is-active'));
      card.classList.add('is-active');
    }));

    const counters = $$('.atlas-count[data-target]');
    counters.forEach(counter => { counter.textContent = `${counter.dataset.target}${counter.dataset.suffix || ''}`; });
    if ('IntersectionObserver' in window && !reduced()) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.add('motion-surface-figure');
      }), {threshold:.5});
      counters.forEach(counter => observer.observe(counter));
    }

    $$('.atlas-feature-visual img, .atlas-gallery img').forEach(image => image.addEventListener('error', () => {
      image.closest('figure')?.classList.add('image-unavailable');
      image.alt = `${image.alt} — visuel indisponible`;
    }, { once: true }));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
