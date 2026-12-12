(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('button[data-anim]').forEach(btn => {
    const svg = btn.closest('figure').querySelector('svg');
    if (!svg) return;
    btn.addEventListener('click', () => {
      const kids = Array.from(svg.children).filter(n => !['defs', 'title', 'desc'].includes(n.tagName.toLowerCase())).slice(1);
      kids.forEach((n, i) => {
        n.style.animation = 'none';
        void n.getBoundingClientRect();
        if (!reduce.matches) {
          n.style.animation = 'pop .5s ease both';
          n.style.animationDelay = (i * 0.35) + 's';
        } else {
          n.style.animation = '';
        }
      });
    });
  });
})();
