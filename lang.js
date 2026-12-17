/* Langues du site : français (source), English (pages -en existantes), Fon et Yorùbá (traductions assistées par outils).
   Choix mémorisé dans localStorage seulement (pas de cookie). Aucune redirection forcée : une proposition discrète si la langue du navigateur correspond.
   Les textes traduits viennent de i18n/<langue>/_common.json et i18n/<langue>/<page>.json (clé = texte français exact). Un texte sans traduction reste en français. */
(() => {
  'use strict';
  const KEY = 'cb-lang';
  const LANGS = { fr: 'Français', en: 'English', fon: 'Fon', yo: 'Yorùbá' };
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* stockage indisponible */ } },
  };
  const file = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  const EN_TWINS = new Set(['benin', 'chapitre-afrique', 'chapitre-agronomie', 'chapitre-botanique', 'chapitre-extraction', 'chapitre-filiere', 'chapitre-histoire', 'chapitre-post-recolte', 'chapitre-sante', 'chapitre-sensoriel', 'outils']);
  const isEn = /-en$/.test(file) || file === 'tools-en';
  const enHref = isEn ? null : (file === 'outils' ? 'tools-en.html' : (EN_TWINS.has(file) ? file + '-en.html' : 'benin-en.html'));
  const frHref = isEn ? (file === 'tools-en' ? 'outils.html' : file.replace(/-en$/, '') + '.html') : null;

  const NOTICE = {
    fon: {
      t: '',
      fr: 'Traduction en fon assistée par des outils : des erreurs sont possibles et ne relèvent pas de la responsabilité des éditeurs. La version française fait foi, surtout pour les contenus de santé.',
      todo: 'Cette page n’est pas encore traduite : elle s’affiche en français.',
    },
    yo: {
      t: 'Ìtumọ̀ èdè Yorùbá yìí jẹ́ èyí tí ẹ̀rọ ràn lọ́wọ́ láti ṣe. Àṣìṣe lè wà níbẹ̀, àwọn olóòtú kò sì ní ẹ̀bi àṣìṣe náà. Èdè Faransé ni ó borí, pàápàá jùlọ nínú àwọn àkọsílẹ̀ nípa ìlera.',
      fr: 'Traduction en yoruba assistée par des outils : des erreurs sont possibles et ne relèvent pas de la responsabilité des éditeurs. La version française fait foi, surtout pour les contenus de santé.',
      todo: 'Cette page n’est pas encore traduite : elle s’affiche en français.',
    },
  };
  const LABELS = {
    fon: { link: 'Proposer une correction', suggest: 'Cette page existe en fon.', yes: 'Afficher en fon', no: 'Non merci', lang: 'Langue' },
    yo: { link: 'Proposer une correction', suggest: 'Cette page existe en yoruba.', yes: 'Afficher en yoruba', no: 'Non merci', lang: 'Langue' },
  };

  const SKIP = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG']);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  let dict = null;
  let current = 'fr';
  const originals = new WeakMap(); // nœud texte -> texte français d'origine

  function translateNode(node, map) {
    if (SKIP.has(node.parentNode && node.parentNode.nodeName.toUpperCase())) return;
    const raw = originals.has(node) ? originals.get(node) : node.nodeValue;
    const key = norm(raw);
    if (!key) return;
    const tr = map[key];
    if (tr) {
      if (!originals.has(node)) originals.set(node, raw);
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      node.nodeValue = lead + tr + trail;
    }
  }
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  function translateAttrs(el, map) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (!v) continue;
      const stash = 'data-fr-' + a;
      const base = el.hasAttribute(stash) ? el.getAttribute(stash) : v;
      const tr = map[norm(base)];
      if (tr) { if (!el.hasAttribute(stash)) el.setAttribute(stash, base); el.setAttribute(a, tr); }
    }
  }
  function walk(root, map) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => translateNode(n, map));
    if (root.querySelectorAll) { translateAttrs(root, map); root.querySelectorAll('[aria-label],[placeholder],[title],[alt]').forEach(e => translateAttrs(e, map)); }
  }
  function restore() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => { if (originals.has(n)) n.nodeValue = originals.get(n); });
    document.querySelectorAll('[data-fr-aria-label],[data-fr-placeholder],[data-fr-title],[data-fr-alt]').forEach(e => {
      for (const a of ATTRS) { const s = 'data-fr-' + a; if (e.hasAttribute(s)) { e.setAttribute(a, e.getAttribute(s)); e.removeAttribute(s); } }
    });
  }

  async function loadJson(url) {
    try { const r = await fetch(url, { credentials: 'omit' }); return r.ok ? await r.json() : null; } catch (e) { return null; }
  }
  async function loadDict(lang) {
    const [common, page] = await Promise.all([loadJson('i18n/' + lang + '/_common.json'), loadJson('i18n/' + lang + '/' + file + '.json')]);
    return { map: Object.assign({}, common || {}, page || {}), hasPage: !!page };
  }

  let observer = null;
  function startObserver() {
    if (observer || !dict) return;
    let timer = null;
    observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (dict && current !== 'fr') { observer.disconnect(); walk(document.body, dict.map); observer.observe(document.body, { childList: true, subtree: true }); } }, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  function stopObserver() { if (observer) { observer.disconnect(); observer = null; } }

  function showNotice(lang, hasPage) {
    removeNotice();
    const n = NOTICE[lang];
    const main = document.getElementById('main') || document.querySelector('main');
    if (!main) return;
    const box = document.createElement('aside');
    box.id = 'lang-notice';
    box.setAttribute('role', 'note');
    box.setAttribute('lang', lang);
    const p1 = document.createElement('p');
    p1.textContent = n.t;
    const p2 = document.createElement('p');
    p2.setAttribute('lang', 'fr');
    p2.textContent = n.fr + (hasPage ? '' : ' ' + n.todo);
    const a = document.createElement('a');
    a.href = 'proposer-une-correction.html';
    a.textContent = LABELS[lang].link;
    p2.appendChild(document.createTextNode(' '));
    p2.appendChild(a);
    if (n.t) box.append(p1);
    box.append(p2);
    const hero = main.querySelector(":scope > .hero");
    if (hero) hero.after(box); else main.insertBefore(box, main.firstChild);
  }
  function removeNotice() { const o = document.getElementById('lang-notice'); if (o) o.remove(); }

  async function apply(lang) {
    current = lang;
    stopObserver();
    restore();
    removeNotice();
    document.documentElement.removeAttribute('data-lang');
    if (lang === 'fr' || lang === 'en') {
      document.documentElement.lang = isEn ? 'en' : 'fr';
      dict = null;
      return;
    }
    dict = await loadDict(lang);
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    walk(document.body, dict.map);
    showNotice(lang, dict.hasPage);
    startObserver();
  }

  function choose(lang) {
    store.set(lang);
    if (lang === 'en') { if (enHref) location.href = enHref; return; }
    if (lang === 'fr' && isEn) { location.href = frHref; return; }
    apply(lang);
  }

  function buildSelector() {
    const host = document.querySelector('.nav-actions');
    if (!host || document.getElementById('lang-select')) return;
    const wrap = document.createElement('div');
    wrap.className = 'lang-switch';
    const sel = document.createElement('select');
    sel.id = 'lang-select';
    sel.setAttribute('aria-label', 'Langue / Language');
    for (const k of Object.keys(LANGS)) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = LANGS[k];
      sel.appendChild(o);
    }
    sel.value = isEn ? 'en' : (store.get() === 'fon' || store.get() === 'yo' ? store.get() : 'fr');
    sel.addEventListener('change', () => { choose(sel.value); });
    wrap.appendChild(sel);
    host.insertBefore(wrap, host.firstChild);
  }

  function suggest() {
    if (store.get() || isEn) return;
    const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(l => String(l).toLowerCase());
    const hit = nav.find(l => /^(fon|yo|en)/.test(l));
    if (!hit) return;
    const lang = hit.startsWith('fon') ? 'fon' : hit.startsWith('yo') ? 'yo' : 'en';
    const bar = document.createElement('div');
    bar.id = 'lang-suggest';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Langue');
    const msg = document.createElement('span');
    msg.textContent = lang === 'en' ? 'English version available.' : (LABELS[lang].suggest);
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.textContent = lang === 'en' ? 'Show in English' : LABELS[lang].yes;
    const no = document.createElement('button');
    no.type = 'button';
    no.textContent = 'Non merci';
    yes.addEventListener('click', () => { bar.remove(); const s = document.getElementById('lang-select'); if (s) s.value = lang; choose(lang); });
    no.addEventListener('click', () => { bar.remove(); store.set('fr'); });
    bar.append(msg, yes, no);
    document.body.appendChild(bar);
  }

  function start() {
    buildSelector();
    const saved = store.get();
    if (saved === 'fon' || saved === 'yo') { if (!isEn) apply(saved); } else { window.addEventListener('scroll', suggest, { once: true, passive: true }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // Interne : liste des textes pour la préparation des traductions (aucune donnée envoyée).
  window.cbLangCollect = () => {
    const out = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; if (SKIP.has(n.parentNode.nodeName.toUpperCase())) continue; const t = norm(originals.has(n) ? originals.get(n) : n.nodeValue); if (t) out.add(t); }
    document.querySelectorAll('[aria-label],[placeholder],[title],[alt]').forEach(e => ATTRS.forEach(a => { const v = e.getAttribute(a); if (v) out.add(norm(v)); }));
    return [...out];
  };
})();
