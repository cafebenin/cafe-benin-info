(() => {
  'use strict';
  const groups = [...document.querySelectorAll('.nav-links .nav-group')];
  if (!groups.length) return;
  groups.forEach(g => g.addEventListener('toggle', () => { if (g.open) groups.forEach(o => { if (o !== g) o.open = false; }); }));
  document.addEventListener('click', e => { groups.forEach(g => { if (g.open && !g.contains(e.target)) g.open = false; }); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const g = groups.find(x => x.open);
    if (g) { g.open = false; g.querySelector('summary')?.focus(); }
  });
  groups.forEach(g => g.addEventListener('focusout', e => { if (g.open && !g.contains(e.relatedTarget)) g.open = false; }));

  // Liens vers les pages-hubs (Tout voir) et libellé de la 5e porte
  const HUBS = { 'Apprendre': 'apprendre.html', 'Bénin et Afrique': 'benin-afrique.html', 'Données': 'donnees.html', 'Pratiquer': 'pratiquer.html', 'Projet': 'projet.html' };
  document.querySelectorAll('.nav-group, .mobile-group').forEach(g => {
    const sum = g.querySelector('summary'); const panel = g.querySelector('.nav-group-panel, .mobile-group-panel');
    if (!sum || !panel) return;
    const key = sum.textContent.trim(); const href = HUBS[key];
    if (!href || panel.querySelector('[data-hub]')) return;
    const mobile = g.classList.contains('mobile-group');
    const a = document.createElement('a'); a.href = href; a.dataset.hub = '1'; a.dataset.ico = '1';
    if (mobile) a.className = 'mobile-link';
    if (location.pathname.replace(/^\//, '').replace(/\.html$/, '') === href.replace('.html', '')) a.setAttribute('aria-current', 'page');
    a.textContent = 'Tout voir : ' + (key === 'Projet' ? 'Méthode et projet' : key); a.style.fontWeight = '700';
    panel.insertBefore(a, panel.firstChild);
    if (key === 'Projet') {
      sum.textContent = 'Méthode et projet';
      const p = document.createElement('a'); p.href = 'plan-du-site.html'; p.dataset.ico = '1'; if (mobile) p.className = 'mobile-link'; p.textContent = 'Plan du site'; panel.appendChild(p);
    }
  });
})();

(() => {
  'use strict';
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.getElementById('progress') && document.querySelector('main')) {
    const b = document.createElement('div'); b.className = 'fx-bar'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b);
    const u = () => { const m = document.documentElement.scrollHeight - innerHeight; b.style.width = (m > 0 ? Math.min(100, scrollY / m * 100) : 0) + '%'; };
    addEventListener('scroll', u, { passive: true }); u();
  }
  if (!rm) document.querySelector('a.pm-card[href="benin.html"]')?.classList.add('fx-beam');
  const n = document.querySelector('.stat-num[data-to]');
  if (n && !rm && 'IntersectionObserver' in window) {
    const to = parseFloat(n.dataset.to), dec = +n.dataset.dec || 0, fin = n.textContent;
    const io = new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now();
      (function f(x) { const p = Math.min(1, (x - t0) / 1200); n.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec).replace('.', ','); if (p < 1) requestAnimationFrame(f); else n.textContent = fin; })(t0); }, { threshold: .6 });
    io.observe(n);
  }
})();

/* Accueil lot 4 : compteurs des repères (final affiché sans JS, coupé si animations réduites) */
(()=>{const els=document.querySelectorAll('.l4-count');if(!els.length||matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver((es)=>{es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const to=+e.target.dataset.to,t0=performance.now();const f=(t)=>{const k=Math.min(1,(t-t0)/900);e.target.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})},{threshold:.4});els.forEach(e=>io.observe(e))})();
