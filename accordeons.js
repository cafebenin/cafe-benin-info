'use strict';
/* Accordéons Café Bénin (2026-12-17) — pages longues regroupées, rien supprimé.
   - Amélioration progressive : sans JS, tout reste visible et lisible.
   - Motif APG : titre > bouton[aria-expanded][aria-controls] + panneau[hidden].
   - Premier bloc ouvert, Tout déplier / Tout replier, lien profond par #hash
     (ouvre le bloc visé, y compris un élément intérieur), impression déplie
     tout puis restaure, prefers-reduced-motion respecté, clavier natif
     (Entrée/Espace) + flèches haut/bas, Début/Fin entre en-têtes.
   - Ne touche ni aux compteurs, ni à la carte, ni aux formulaires, ni aux
     guides déjà paginés (guide-nav), ni aux outils déjà un-par-un. */
(() => {
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en') || /-en\.html$/.test(page);
  const T = en
    ? { label: 'Explore by pill', openAll: 'Expand whole page', closeAll: 'Collapse whole page', search:'Search this page', all:'All', results:'matching sections', intentions:'Start here' }
    : { label: 'Explorer en pilules', openAll: 'Tout déplier la page', closeAll: 'Tout replier la page', search:'Rechercher dans cette page', all:'Tout', results:'sections correspondantes', intentions:'Commencer ici' };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* Périmètre par page. modes : sections | articles | h2 | faq */
  const CONFIG = {
    'index.html': { mode: 'sections', minText: 150, exclude: '#hero,#da-carte-benin,#newsletter,.p1p2-share,.cb-extra,.cb-home-index' },
    'compagnons-du-cafe.html': { mode: 'articles', selector: 'main article.da-fiche-phare, main article.da-compagnon' },
    'parcours-7-jours.html': { mode: 'articles', selector: 'main article.p1p2-day' },
    'parcours-7-jours-en.html': { mode: 'articles', selector: 'main article.p1p2-day' },
    'carnet-terrain-benin.html': { mode: 'h2' },
    'questions.html': { mode: 'faq' },
    'benin.html': { mode: 'sections', exclude: '.p1p2-share,.cb-extra' },
    'anecdotes.html': { mode: 'articles', selector: 'main article.anec' },
    'atlas.html': { mode: 'sections', exclude: '.observatory-hero,.cb-extra' },
    'recettes.html': { mode: 'sections', selector: 'main section.fiche', exclude: '.cb-extra' },
  };
  const cfg = CONFIG[page] || (/^chapitre-.+\.html$/.test(page)
    ? { mode: 'sections', exclude: '.chapter-hero,.cb-r-print-sheet,.p1p2-share,.cb-extra' }
    : (page === '404.html' ? null : { mode: 'auto', minText: 180,
        exclude: '[data-no-fold],#hero,.hero,.chapter-hero,.observatory-hero,#da-carte-benin,#newsletter,.p1p2-share,.cb-r-print-sheet' }));
  if (!cfg) return;
  const main = document.querySelector('main');
  if (!main) return;

  const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'section';
  const usedIds = new Set([...document.querySelectorAll('[id]')].map(e => e.id));
  const uniqueId = base => { let id = base, n = 2; while (usedIds.has(id)) id = `${base}-${n++}`; usedIds.add(id); return id; };

  const items = []; // {target, heading, btn, panel}

  function headingOf(target) {
    const direct = target.querySelector(':scope > h2, :scope > h3');
    if (direct) return direct;
    for (const h of target.querySelectorAll('h2, h3')) {
      if (h.closest('section, article, details, nav') === target || !h.closest('section, article, details, nav')) return h;
    }
    return target.querySelector('h2, h3');
  }

  function makeAccordion(target, heading, moveNodes, insertPanel) {
    if (!heading || heading.querySelector('a, button, input, select, textarea')) return null;
    if (!moveNodes.length) return null;
    const base = target.id || slugify(heading.textContent);
    const panel = document.createElement('div');
    panel.className = 'cb-acc-panel';
    panel.id = uniqueId(`${base}-panel`);
    insertPanel(panel);
    moveNodes.forEach(n => panel.appendChild(n));

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cb-acc-btn';
    btn.id = uniqueId(`${base}-btn`);
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', panel.id);
    const txt = document.createElement('span');
    txt.className = 'cb-acc-txt';
    while (heading.firstChild) txt.appendChild(heading.firstChild);
    btn.appendChild(txt);
    heading.appendChild(btn);
    heading.classList.add('cb-acc-head');
    target.classList.add('cb-acc');
    panel.hidden = true;
    const item = { target, heading, btn, panel };
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      setOpen(item, open);
      const hash = target.id || panel.id;
      history.replaceState(null, '', open ? `#${hash}` : location.pathname + location.search);
    });
    items.push(item);
    return item;
  }

  function accordionize(target) {
    const heading = headingOf(target);
    if (!heading) return;
    if (heading.parentElement === target) {
      const move = [];
      let n = heading.nextSibling;
      while (n) { const next = n.nextSibling; move.push(n); n = next; }
      makeAccordion(target, heading, move, panel => heading.after(panel));
      return;
    }
    /* Titre imbriqué : l'enfant direct de la cible qui le contient. */
    let top = heading;
    while (top.parentElement !== target) top = top.parentElement;
    const afterHeading = [];
    let n = heading.nextSibling;
    while (n) { const next = n.nextSibling; afterHeading.push(n); n = next; }
    if (top.classList.contains('da-tete') || top.nextElementSibling) {
      /* En-tête de section : le panneau suit l'en-tête, dans la section. */
      const move = [...afterHeading];
      let s = top.nextSibling;
      while (s) { const next = s.nextSibling; move.push(s); s = next; }
      if (move.some(x => x.nodeType === 1)) {
        makeAccordion(target, heading, move, panel => top.after(panel));
        return;
      }
    }
    /* Conteneur unique (ex. .container) : panneau dans le conteneur,
       après le bloc qui porte le titre. */
    let inner = heading;
    while (inner.parentElement !== top) inner = inner.parentElement;
    const move = [...afterHeading];
    let s = inner.nextSibling;
    while (s) { const next = s.nextSibling; move.push(s); s = next; }
    makeAccordion(target, heading, move, panel => inner.after(panel));
  }

  function setOpen(item, open) {
    item.btn.setAttribute('aria-expanded', String(open));
    item.panel.hidden = !open;
    if(item.pill){item.pill.setAttribute('aria-expanded',String(open));item.pill.classList.toggle('is-open',open);}
  }
  const mainDetails = () => [...main.querySelectorAll('details')];
  function setAll(open) {
    items.forEach(i => setOpen(i, open));
    mainDetails().forEach(d => { d.open = open; });
  }

  /* --- Construction selon le mode --- */
  if (cfg.mode === 'auto') {
    const secs=[...document.querySelectorAll('main section')]
      .filter(s=>!s.parentElement.closest('section'))
      .filter(s=>!(cfg.exclude && s.matches(cfg.exclude)))
      .filter(s=>s.textContent.trim().length>=cfg.minText)
      .filter(s=>!s.classList.contains('gn-off'));
    secs.forEach(accordionize);
    if (!items.length) {
      [...main.querySelectorAll('h2')].filter(h=>!h.closest('.p1p2-share,details,nav,form')).forEach(h=>{
        const move=[];let n=h.nextSibling;
        while(n&&!(n.nodeType===1&&(n.tagName==='H2'||n.classList.contains('p1p2-share')))){const next=n.nextSibling;move.push(n);n=next;}
        if(move.some(x=>x.nodeType===1)&&move.map(x=>x.textContent||'').join(' ').trim().length>=cfg.minText)
          makeAccordion(h.parentElement,h,move,panel=>h.after(panel));
      });
    }
  } else if (cfg.mode === 'sections') {
    const sel = cfg.selector || 'main section';
    [...document.querySelectorAll(sel)]
      .filter(s => !s.parentElement.closest('section'))           // pas de double pliage imbriqué
      .filter(s => !(cfg.exclude && s.matches(cfg.exclude)))
      .filter(s => !cfg.minText || s.textContent.trim().length >= cfg.minText)
      .filter(s => !s.classList.contains('gn-off') && !s.classList.contains('cv-sec')) // guides déjà paginés
      .forEach(accordionize);
  } else if (cfg.mode === 'articles') {
    [...document.querySelectorAll(cfg.selector)].forEach(accordionize);
  } else if (cfg.mode === 'h2') {
    /* Groupes h2 d'un même conteneur (carnet de terrain). */
    const heads = [...main.querySelectorAll('h2')]
      .filter(h => !h.closest('.p1p2-share, .cb-extra'));
    heads.forEach(h => {
      const move = [];
      let n = h.nextSibling;
      while (n && !(n.nodeType === 1 && (n.tagName === 'H2' || n.classList.contains('p1p2-share')))) {
        const next = n.nextSibling; move.push(n); n = next;
      }
      if (move.some(x => x.nodeType === 1)) {
        makeAccordion(h.parentElement, h, move, panel => h.after(panel));
      }
    });
  } else if (cfg.mode === 'faq') {
    /* FAQ déjà en <details> natifs : on garde, on ajoute barre + 1er ouvert. */
    const first = main.querySelector('details');
    if (first) first.open = true;
  }

  /* Deuxième passe : enveloppes longues des pages déjà configurées
     (atlas visuel, schémas, sections hôtes), sans toucher hero/carte/formulaires. */
  if (cfg.mode !== 'faq') {
    [...main.querySelectorAll(':scope > section, :scope > div.container')]
      .filter(s=>!s.classList.contains('cb-acc')&&!s.hasAttribute('data-no-fold'))
      .filter(s=>!s.matches('#hero,.hero,.observatory-hero,#da-carte-benin,#newsletter,.p1p2-share,.cb-extra,.cb-guide-route,.cb-r-checklist'))
      .filter(s=>s.textContent.trim().length>=700)
      .filter(s=>!s.querySelector('form'))
      .forEach(accordionize);
  }
  /* Pilules imbriquées prudentes : h3 longs dans les panneaux, jamais dans
     cartes/formulaires/détails existants. Contenu seulement déplacé. */
  const topItems=[...items];
  topItems.forEach(parent=>{
    [...parent.panel.querySelectorAll('h3')].forEach(h=>{
      if(h.closest('details,form,nav,article,li,td')||h.querySelector('a,button,input'))return;
      const move=[];let n=h.nextSibling;
      while(n&&!(n.nodeType===1&&['H2','H3'].includes(n.tagName))){const next=n.nextSibling;move.push(n);n=next;}
      const len=move.map(x=>x.textContent||'').join(' ').trim().length;
      if(len<420||!move.some(x=>x.nodeType===1))return;
      const before=items.length;
      makeAccordion(h.parentElement,h,move,panel=>h.after(panel));
      if(items.length>before){const sub=items[items.length-1];sub.nested=true;sub.parent=parent;sub.target.classList.add('cb-acc-nested');}
    });
  });
  if (!items.length && cfg.mode !== 'faq') return;
  /* Pas de rôle region : évite les landmarks dupliqués (APG, optionnel). */

  /* Premier bloc ouvert (sauf si un lien profond vise un autre bloc). */
  if (items.length && items[0].panel.textContent.trim().length < 700) setOpen(items[0], true);

  /* --- Barre Tout déplier / Tout replier --- */
  const bar = document.createElement('nav');
  bar.className = 'cb-acc-toolbar cb-pilules';
  bar.setAttribute('aria-label', T.label);
  const head=document.createElement('div');head.className='cb-pilules-head';
  head.innerHTML=`<span class="cb-acc-label">${T.label}</span><span class="cb-pilules-count" aria-live="polite"></span>`;
  const search=document.createElement('input');search.type='search';search.className='cb-pilules-search';
  search.placeholder=T.search;search.setAttribute('aria-label',T.search);search.autocomplete='off';
  const bOpen = document.createElement('button');
  bOpen.type = 'button'; bOpen.textContent = T.openAll;
  bOpen.addEventListener('click', () => setAll(true));
  const bClose = document.createElement('button');
  bClose.type = 'button'; bClose.textContent = T.closeAll;
  bClose.addEventListener('click', () => setAll(false));
  const actions=document.createElement('div');actions.className='cb-pilules-actions';actions.append(search,bOpen,bClose);
  const rail=document.createElement('div');rail.className='cb-pilules-rail';
  const top=items.filter(i=>!i.nested);
  const count=head.querySelector('.cb-pilules-count');
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  top.forEach((item,idx)=>{
    const pill=document.createElement('button');pill.type='button';pill.className='cb-pill';
    pill.textContent=item.heading.textContent.trim().replace(/\s+/g,' ').slice(0,72);
    pill.setAttribute('aria-controls',item.panel.id);const initiallyOpen=item.btn.getAttribute('aria-expanded')==='true';pill.setAttribute('aria-expanded',String(initiallyOpen));
    if(initiallyOpen)pill.classList.add('is-open');
    item.pill=pill;
    pill.addEventListener('click',()=>{
      const open=item.btn.getAttribute('aria-expanded')!=='true';setOpen(item,open);
      history.replaceState(null,'',open?`#${item.target.id||item.panel.id}`:location.pathname+location.search);
      if(open)item.heading.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});
    });
    rail.appendChild(pill);
  });
  const updateCount=n=>{count.textContent=`${n} ${T.results}`;};updateCount(top.length);
  search.addEventListener('input',()=>{
    const q=norm(search.value.trim());let n=0;
    top.forEach(item=>{
      const hit=!q||norm(item.target.textContent).includes(q);
      item.pill.hidden=!hit;if(hit){n++;if(q)setOpen(item,true);}
    });updateCount(n);
  });
  bar.append(head,actions,rail);
  const anchor = items.length
    ? (cfg.mode === 'h2' ? items[0].heading : items[0].target)
    : main.querySelector('details');
  /* Place fixe dans l'ossature : la barre vient toujours APRES l'entete de page
     (fil d'Ariane, sur-titre, titre, resume, sommaire), jamais avant. */
  const headSels = ['main .cbx-breadcrumb','main .eyebrow','main h1','main .lead','main .page-intro','main .cb-r-toc','main .da-intro'];
  let headEnd = null;
  headSels.forEach(sel => {
    let el = null;
    try { el = main.querySelector(sel); } catch(e) { el = null; }
    if (el && (!headEnd || (headEnd.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING))) headEnd = el;
  });
  const heroBox = headEnd ? headEnd.closest('.hero, .chapter-hero, .da-hero') : null;
  if (heroBox && main.contains(heroBox)) {
    heroBox.after(bar);
  } else if (headEnd && main.contains(headEnd)) {
    /* On laisse passer le bloc de tete et ses paragraphes d'introduction. */
    let after = headEnd, n = 0;
    while (n < 4) {
      let nx = after.nextElementSibling;
      while (!nx && after.parentElement && after.parentElement !== main && after.parentElement.tagName !== 'MAIN') {
        after = after.parentElement;
        nx = after.nextElementSibling;
      }
      if (nx && nx.tagName === 'P') { after = nx; n++; } else break;
    }
    after.after(bar);
  } else if (anchor) {
    let host = anchor;
    const parentDisplay = anchor.parentElement ? getComputedStyle(anchor.parentElement).display : '';
    if (parentDisplay === 'grid' || parentDisplay === 'flex') {
      while (host.parentElement && host.parentElement !== main && host.parentElement !== document.body) host = host.parentElement;
    }
    host.before(bar);
  }

  /* --- Clavier : flèches / Début / Fin entre en-têtes (APG, optionnel) --- */
  items.forEach((item, idx) => {
    item.btn.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowDown') j = Math.min(idx + 1, items.length - 1);
      else if (e.key === 'ArrowUp') j = Math.max(idx - 1, 0);
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = items.length - 1;
      if (j !== null) { e.preventDefault(); items[j].btn.focus(); }
    });
  });

  /* --- Lien profond : ouvrir le bloc visé (ou contenant la cible) --- */
  function openFromHash(scroll) {
    if (!location.hash || location.hash.length < 2) return false;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = location.hash.slice(1); }
    const el = document.getElementById(id);
    if (!el) return false;
    let opened = false;
    items.forEach(item => {
      if (item.target === el || item.panel === el || item.btn === el || item.panel.contains(el) || item.heading.contains(el)) {
        setOpen(item, true); if(item.parent)setOpen(item.parent,true); opened = true;
      }
    });
    const det = el.closest ? el.closest('details') : null;
    if (det && main.contains(det)) { det.open = true; opened = true; }
    if (el.tagName === 'DETAILS' && main.contains(el)) { el.open = true; opened = true; }
    if (opened && scroll) {
      requestAnimationFrame(() => setTimeout(() => {
        el.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
      }, 30));
    }
    return opened;
  }
  openFromHash(true);
  addEventListener('hashchange', () => openFromHash(true));

  /* --- Impression : tout déplier, puis restaurer l'état du lecteur --- */
  let saved = null;
  addEventListener('beforeprint', () => {
    saved = {
      acc: items.map(i => i.btn.getAttribute('aria-expanded') === 'true'),
      det: mainDetails().map(d => d.open),
    };
    setAll(true);
  });
  addEventListener('afterprint', () => {
    if (!saved) return;
    items.forEach((i, k) => setOpen(i, saved.acc[k]));
    mainDetails().forEach((d, k) => { d.open = saved.det[k]; });
    saved = null;
  });
})();
