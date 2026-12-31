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
  const figures = [...document.querySelectorAll('.stat-num[data-to], .l4-count')];
  if (figures.length && !rm && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        target.classList.add('motion-surface-figure');
      });
    }, {threshold:.5});
    figures.forEach(figure => observer.observe(figure));
  }
})();

/* Pages longues sur téléphone : les sections au-delà des deux premières se replient derrière un bouton.
   Rien n'est retiré : le contenu reste dans la page (attribut hidden), un lien #ancre ou l'impression le rouvre. Sans JS, tout reste visible. */
(()=>{if(!matchMedia('(max-width:767px)').matches)return;
if(/\/(confidentialite|mentions-legales|rgpd|conditions)(\.html)?\/?$/.test(location.pathname))return;
const main=(document.getElementById('main')||document.getElementById('accueil'));if(!main)return;const home=/(?:^|\/)(?:index\.html)?$/.test(location.pathname);
const secs=[...main.querySelectorAll(':scope > section')].filter(s=>s.hasAttribute('data-fold')||(!s.hasAttribute('data-no-fold')&&!s.querySelector('.da-filtres,.da-compagnons-teaser,.da-carte-zone')));if(secs.length<(home?2:4))return;
const en=document.documentElement.lang==='en';const T=en?['Show this section','Hide this section']:['Afficher cette section','Masquer cette section'];
let n=0;const groups=[];
const KS=home?0:(main.getBoundingClientRect().height>6500?1:2);
secs.forEach((s,i)=>{if(i<KS)return;const c=s.querySelector(':scope > .container')||s;const h=c.querySelector('h2');if(!h)return;
let head=h;while(head.parentElement&&head.parentElement!==c)head=head.parentElement;
let keepTo=head;const nx=head.nextElementSibling;if(nx&&nx.tagName==='P')keepTo=nx;
const body=[];for(let e=keepTo.nextElementSibling;e;e=e.nextElementSibling)if(!e.hasAttribute('data-sf-wrap'))body.push(e);
if(!body.length||body.reduce((a,e)=>a+e.getBoundingClientRect().height,0)<500){if(s.getBoundingClientRect().height<800||c.children.length<2)return;keepTo=c.children[0];body.length=0;for(let e=keepTo.nextElementSibling;e;e=e.nextElementSibling)if(!e.hasAttribute('data-sf-wrap'))body.push(e);if(!body.length)return}
n++;const id='sf'+n;body.forEach(e=>{e.setAttribute('data-sf-body',id);e.hidden=true});
const w=document.createElement('p');w.setAttribute('data-sf-wrap','1');w.className='sf-wrap';
const b=document.createElement('button');b.type='button';b.className='sf-btn';b.setAttribute('aria-expanded','false');b.textContent=T[0];
b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';body.forEach(e=>{e.hidden=!o});b.setAttribute('aria-expanded',String(o));b.textContent=T[o?1:0]});
w.appendChild(b);keepTo.insertAdjacentElement('afterend',w);groups.push(b)});
const openFor=t=>{const e=t&&t.closest&&t.closest('[data-sf-body]');if(!e)return;const b=groups.find((x,i)=>x.parentElement.parentElement.contains(e)&&x.getAttribute('aria-expanded')!=='true');if(b)b.click()};
document.addEventListener('click',ev=>{const a=ev.target.closest&&ev.target.closest('a[href*="#"]');if(a&&a.hash.length>1)try{openFor(document.getElementById(decodeURIComponent(a.hash.slice(1))))}catch(e){}},true);
addEventListener('hashchange',()=>{if(location.hash.length>1)try{openFor(document.getElementById(decodeURIComponent(location.hash.slice(1))))}catch(e){}});
document.addEventListener('input',()=>groups.forEach(b=>{if(b.getAttribute('aria-expanded')!=='true')b.click()}),true);
addEventListener('beforeprint',()=>main.querySelectorAll('[data-sf-body]').forEach(e=>{e.hidden=false}));
if(location.hash.length>1)try{openFor(document.getElementById(decodeURIComponent(location.hash.slice(1))))}catch(e){}
})();

/* Listes très longues : les 4 premiers éléments restent visibles, les suivants se déplient. Rien n'est retiré. */
(()=>{if(!matchMedia('(max-width:767px)').matches)return;
if(/\/(confidentialite|mentions-legales|rgpd|conditions)(\.html)?\/?$/.test(location.pathname))return;
const main=(document.getElementById('main')||document.getElementById('accueil'));if(!main)return;const en=document.documentElement.lang==='en';let n=0;const btns=[];
const vis=e=>e.getBoundingClientRect().height>0;
const KEEP0=4;const run=()=>{const cands=[...main.querySelectorAll('div,ul,ol,section,dl')].filter(e=>!e.closest('[data-sf-body],[data-tl-body],[hidden],details,nav,header,footer,aside,[role=dialog],.da-atlas,[data-no-fold]')&&!e.dataset.tl&&(([...e.children].filter(vis).length>=KEEP0+2&&e.getBoundingClientRect().height>1500)||([...e.children].filter(vis).length>=5&&e.getBoundingClientRect().height>1200&&e.getBoundingClientRect().height/e.children.length>200)));
const deep=cands.filter(e=>!cands.some(o=>o!==e&&e.contains(o)));
const arts=[...main.querySelectorAll('article')].filter(e=>!e.dataset.tl&&!e.closest('[data-sf-body],[data-tl-body],[hidden],details,.da-compagnons-teaser')&&e.getBoundingClientRect().height>1000&&[...e.children].filter(vis).length>=5);
[...deep.filter(e=>!arts.includes(e)),...arts].forEach(e=>{const KEEP=arts.includes(e)?3:([...e.children].filter(vis).length>=6?4:3);e.dataset.tl='1';const kids=[...e.children].filter(k=>k instanceof HTMLElement&&!k.hasAttribute('data-sf-wrap')&&vis(k));const rest=kids.slice(KEEP);if(rest.length<2)return;n++;const id='tl'+n;
rest.forEach(k=>{k.setAttribute('data-tl-body',id);k.hidden=true});
const w=document.createElement('div');w.setAttribute('data-sf-wrap','1');w.className='sf-wrap';const b=document.createElement('button');b.type='button';b.className='sf-btn';b.setAttribute('aria-expanded','false');
const hh=rest.map(k=>k.querySelector('h2,h3,h4')).find(Boolean);const ht=hh?hh.textContent.replace(/\s+/g,' ').trim().slice(0,38):'';
const L=o=>en?(o?'Show fewer':(ht?'Show: '+ht+(rest.length>1?' (+'+(rest.length-1)+')':''):'Show '+rest.length+' more')):(o?'Afficher moins':(ht?'Afficher : '+ht+(rest.length>1?' (+'+(rest.length-1)+')':''):'Afficher les '+rest.length+' suivants'));b.textContent=L(false);
b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';rest.forEach(k=>{k.hidden=!o});b.setAttribute('aria-expanded',String(o));b.textContent=L(o)});
w.appendChild(b);e.insertAdjacentElement('afterend',w);btns.push(b)})};
const open=()=>btns.forEach(b=>{if(b.getAttribute('aria-expanded')!=='true')b.click()});
const openFor=t=>{const e=t&&t.closest&&t.closest('[data-tl-body]');if(!e)return;const b=btns.find(x=>x.previousElementSibling===null&&x.parentElement.previousElementSibling&&x.parentElement.previousElementSibling.contains(e));if(b&&b.getAttribute('aria-expanded')!=='true')b.click()};
document.addEventListener('input',open,true);
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('#main button:not(.sf-btn)');if(t)setTimeout(open,0);const a=ev.target.closest&&ev.target.closest('a[href*="#"]');if(a&&a.hash.length>1)try{openFor(document.getElementById(decodeURIComponent(a.hash.slice(1))))}catch(e){}},true);
addEventListener('beforeprint',()=>main.querySelectorAll('[data-tl-body]').forEach(e=>{e.hidden=false}));
const go=()=>{run()};setTimeout(go,900);setTimeout(go,2500);
})();

/* Pied de page : replié sur téléphone derrière un bouton (liens conservés dans la page). */
(()=>{if(!matchMedia('(max-width:767px)').matches)return;const f=document.querySelector('footer');if(!f||f.classList.contains('cb-r-full-footer'))return;
const run=()=>{if(f.dataset.sf)return;const c=f.querySelector(':scope > .container')||f;const kids=[...c.children].filter(k=>k.getBoundingClientRect().height>0);if(kids.length<2||f.getBoundingClientRect().height<700)return;f.dataset.sf='1';
const en=document.documentElement.lang==='en';const rest=kids.slice(1);rest.forEach(k=>{k.setAttribute('data-sf-body','foot');k.hidden=true});
const w=document.createElement('p');w.setAttribute('data-sf-wrap','1');w.className='sf-wrap';const b=document.createElement('button');b.type='button';b.className='sf-btn';b.setAttribute('aria-expanded','false');
const L=o=>en?(o?'Hide footer links':'Show footer links'):(o?'Masquer les liens du pied de page':'Afficher les liens du pied de page');b.textContent=L(false);
b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';rest.forEach(k=>{k.hidden=!o});b.setAttribute('aria-expanded',String(o));b.textContent=L(o)});
w.appendChild(b);kids[0].insertAdjacentElement('afterend',w);addEventListener('beforeprint',()=>rest.forEach(k=>{k.hidden=false}))};
setTimeout(run,1200)})();

/* Langues (fr, en, fon, yoruba) : voir lang.js */
(()=>{const s=document.createElement('script');s.src='lang.js?v=restructure-1';document.head.appendChild(s)})();

/* Guides pratiques : navigation "Aller à" par besoin (guide-nav.js) */
(()=>{if(!document.querySelector("section.cv-sec"))return;const s=document.createElement("script");s.src="guide-nav.js";document.head.appendChild(s)})();

/* Espace vide sous un en-tete collant : le page-shell compte un en-tete fixe */
(()=>{const h=document.querySelector("header.nav,.nav");if(h&&getComputedStyle(h).position==="sticky")document.documentElement.classList.add("nav-sticky")})();

/* Un retour visuel sur la sortie réelle des outils, sans changer leur texte ni leurs annonces. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  if (!main || !('MutationObserver' in window)) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = '#acad-count,#bag-result,#brew-coffee,#brew-steps,#diagnosis-result,#journal-status,#dict-visible-count,#research-result,#chapter-progress,output,[role="status"]:not(.sr-only)';
  const pending = new Set();
  let frame = 0;
  const timers = new WeakMap();
  const replay = () => {
    frame = 0;
    pending.forEach(node => {
      if (!node.isConnected || !node.textContent.trim() || reduce.matches) return;
      clearTimeout(timers.get(node));
      node.removeAttribute('data-motion-feedback');
      requestAnimationFrame(() => {
        if (!node.isConnected || reduce.matches) return;
        node.setAttribute('data-motion-feedback', 'true');
        timers.set(node, setTimeout(() => node.removeAttribute('data-motion-feedback'), 370));
      });
    });
    pending.clear();
  };
  new MutationObserver(records => {
    if (reduce.matches) return;
    for (const record of records) {
      const node = record.target instanceof Element ? record.target : record.target.parentElement;
      const match = node?.closest(targets);
      if (match && main.contains(match) && match.getClientRects().length) pending.add(match);
    }
    if (pending.size && !frame) frame = requestAnimationFrame(replay);
  }).observe(main, { childList: true, characterData: true, subtree: true });
})();

/* Apparition douce des cartes et schémas, inactive si l'utilisateur réduit les animations. */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
const t=[...document.querySelectorAll('.cb-r-card,figure.cb-schema')];if(!t.length)return;
t.forEach(e=>e.classList.add('cb-reveal'));
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('cb-reveal-in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
t.forEach(e=>io.observe(e));})();
