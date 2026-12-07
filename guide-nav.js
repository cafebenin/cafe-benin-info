/* Guides pratiques : "Aller à" par besoin + un module affiché à la fois.
   Aucun texte n'est modifié ou retiré : toutes les sections restent dans la page (masquées par une classe),
   "Tout afficher", l'impression, les liens #ancre et la recherche les rouvrent. Sans JavaScript, tout reste visible. */
(() => {
  'use strict';
  const main = document.getElementById('main') || document.getElementById('accueil');
  if (!main) return;
  const secs = [...main.querySelectorAll(':scope > section.cv-sec')];
  if (secs.length < 6) return;
  const en = document.documentElement.lang === 'en';
  const MODS = [
    ['regles', 'Règles, hygiène et risques', /légal|douane|import|hygi|sécurité|securite|réchaud|immatricul|risque|formalit|démarche|assurance|nigeria|réglement|règle|autoris|licence/i],
    ['lieu', 'Lieu et aménagement', /quartier|emplacement|local\b|plan\b|électricit|lumière|zone|flux|ergonom|meuble|prise|chaise|aménag|forme du|ambiance|espace/i],
    ['equip', 'Équipement et produits', /équipement|matériel|café vert|torréfaction|produit|stock|approvision|carte\b|menu|fournisseur|machine/i],
    ['argent', 'Argent et chiffres', /budget|prix|coût|cout|rentab|financ|taux|gouvernement|mesure|trésorerie|paiement|calcul|chiffr|fcfa|recette|marge/i],
    ['vendre', 'Clients, vente et exploitation', /client|marché|vente|personnel|horaire|marketing|communic|exploit|journée|trajet|demande|fréquent/i],
    ['start', 'Démarrer et décider', /résumé|verdict|nouveau|bref|décision|démarrage|départ|scénario|choisir|synthèse|conclusion|essentiel/i]
  ];
  const info = secs.map((s, i) => {
    const h = s.querySelector('h2');
    const title = h ? h.textContent.trim() : 'Section ' + (i + 1);
    let mod = i === 0 ? 'start' : null;
    if (!mod) for (const m of MODS) if (m[2].test(title)) { mod = m[0]; break; }
    return { s, title, mod: mod || 'autres', id: s.id || (h && h.id) || '' };
  });
  const names = Object.fromEntries(MODS.map(m => [m[0], m[1]]));
  names.autres = 'Autres sections';
  const order = [...MODS.map(m => m[0]).filter(k => k === 'start'), ...MODS.map(m => m[0]).filter(k => k !== 'start'), 'autres'];
  const used = order.filter(k => info.some(x => x.mod === k));
  if (used.length < 2) return;
  info.forEach((x, i) => { if (!x.s.id) x.s.id = 'gn-s' + (i + 1); x.id = x.s.id; });

  const nav = document.createElement('nav');
  nav.className = 'gn-nav';
  nav.setAttribute('aria-label', 'Aller à une partie du guide');
  const t = document.createElement('p');
  t.className = 'gn-title';
  t.textContent = 'Aller à';
  nav.appendChild(t);
  const row = document.createElement('div');
  row.className = 'gn-chips';
  nav.appendChild(row);
  const list = document.createElement('div');
  list.className = 'gn-list';
  nav.appendChild(list);
  const btns = {};
  const all = document.createElement('button');
  all.type = 'button'; all.className = 'gn-chip'; all.textContent = 'Tout afficher'; all.setAttribute('aria-pressed', 'false');
  let showAll = false, current = used[0];
  const apply = () => {
    info.forEach(x => x.s.classList.toggle('gn-off', !showAll && x.mod !== current));
    used.forEach(k => { btns[k].setAttribute('aria-pressed', String(!showAll && k === current)); });
    all.setAttribute('aria-pressed', String(showAll));
    list.innerHTML = '';
    const ul = document.createElement('ul');
    info.filter(x => showAll || x.mod === current).forEach(x => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + x.id; a.textContent = x.title; li.appendChild(a); ul.appendChild(li);
    });
    list.appendChild(ul);
  };
  used.forEach(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gn-chip';
    b.textContent = names[k] + ' (' + info.filter(x => x.mod === k).length + ')';
    b.addEventListener('click', () => { showAll = false; current = k; apply(); nav.scrollIntoView({ block: 'start' }); });
    btns[k] = b; row.appendChild(b);
  });
  all.addEventListener('click', () => { showAll = !showAll; apply(); });
  row.appendChild(all);
  const first = main.querySelector(':scope > section.cv-sec');
  first.parentNode.insertBefore(nav, first);
  const reveal = () => {
    if (location.hash.length < 2) return;
    let el; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    if (!el) return;
    const x = info.find(y => y.s === el || y.s.contains(el));
    if (x && x.s.classList.contains('gn-off')) { current = x.mod; showAll = false; apply(); el.scrollIntoView(); }
  };
  document.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a[href*="#"]');
    if (!a || a.hash.length < 2) return;
    const x = info.find(y => y.s.id === decodeURIComponent(a.hash.slice(1)));
    if (x && x.s.classList.contains('gn-off')) { current = x.mod; showAll = false; apply(); }
  }, true);
  addEventListener('hashchange', reveal);
  addEventListener('beforeprint', () => info.forEach(x => x.s.classList.remove('gn-off')));
  addEventListener('afterprint', apply);
  document.addEventListener('input', () => { if (!showAll) { showAll = true; apply(); } }, true);
  apply();
  reveal();
})();
