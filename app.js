(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const english = document.documentElement.lang === 'en';
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const safeStore = {
    get(key, fallback = null) { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* Stockage local non disponible. */ } }
  };

  const loadedScripts = new Map();
  const loadScript = src => {
    if (!loadedScripts.has(src)) {
      loadedScripts.set(src, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Chargement impossible : ${src}`));
        document.head.append(script);
      }));
    }
    return loadedScripts.get(src);
  };
  // Le dictionnaire (173 Ko) et l'assistant local ne sont chargés qu'à la première utilisation.
  const ensureDictionary = () => {
    if (window.cafeBeninDictionary || document.documentElement.dataset.cbDictLoading === 'true') return;
    document.documentElement.dataset.cbDictLoading = 'true';
    loadScript('dictionary-v4.js').catch(() => { delete document.documentElement.dataset.cbDictLoading; });
  };

  // Lien d'évitement : déplacer le focus clavier sur la cible (Chrome ne le fait pas seul).
  $$('.skip-link[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  function setCanonical() {
    const canonical = $('link[rel="canonical"]');
    const pageUrl = canonical?.href || location.href.split('#')[0];
    const og = $('meta[property="og:url"]');
    if (og) og.content = pageUrl;
  }

  function toast(message) {
    const target = $('#toast');
    if (!target) return;
    target.textContent = message;
    target.classList.add('show');
    window.clearTimeout(toast.timeout);
    toast.timeout = window.setTimeout(() => target.classList.remove('show'), 2600);
  }

  function setupTheme() {
    const root = document.documentElement;
    const toggle = $('#theme-toggle');
    if (!toggle) return;
    const apply = (value, persist = true) => {
      const theme = value === 'dark' ? 'dark' : 'light';
      root.dataset.theme = theme;
      const themeMeta = $('meta[name="theme-color"]');
      if (themeMeta) themeMeta.content = theme === 'dark' ? '#15110e' : '#f5f0e7';
      toggle.setAttribute('aria-pressed', String(theme === 'dark'));
      if (english) toggle.setAttribute('aria-label', 'Dark mode');
      const label = $('.theme-toggle-label', toggle);
      if (label) label.textContent = english ? (theme === 'dark' ? 'Light' : 'Dark') : (theme === 'dark' ? 'Clair' : 'Sombre');
      if (persist) safeStore.set('cb-theme', theme);
    };
    apply(root.dataset.theme || safeStore.get('cb-theme') || 'light', false);
    toggle.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  }

  function setupNavigation() {
    const header = $('#site-nav');
    const menu = $('#mobile-nav');
    const trigger = $('#nav-toggle');
    let opener = null;
    const focusables = () => menu ? $$('a[href], button:not([disabled])', menu) : [];
    const close = ({ restoreFocus = false } = {}) => {
      if (!menu || !trigger) return;
      menu.classList.remove('open');
      menu.setAttribute('aria-hidden', 'true');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-label', english ? 'Open menu' : (document.documentElement.lang === 'yo' ? 'Ṣí àtòjọ ìwé' : 'Ouvrir le menu')); 
      document.body.classList.remove('menu-open');
      if (restoreFocus) opener?.focus();
    };
    const open = () => {
      if (!menu || !trigger) return;
      opener = document.activeElement;
      menu.classList.add('open');
      menu.setAttribute('aria-hidden', 'false');
      trigger.setAttribute('aria-expanded', 'true');
      trigger.setAttribute('aria-label', english ? 'Close menu' : (document.documentElement.lang === 'yo' ? 'Pa àtòjọ ìwé' : 'Fermer le menu'));
      document.body.classList.add('menu-open');
      focusables()[0]?.focus();
    };

    trigger?.addEventListener('click', () => menu?.classList.contains('open') ? close({ restoreFocus: true }) : open());
    if (menu) $$('.mobile-link', menu).forEach(link => link.addEventListener('click', () => close()));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu?.classList.contains('open')) close({ restoreFocus: true });
      if (event.key !== 'Tab' || !menu?.classList.contains('open')) return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    window.addEventListener('scroll', () => header?.classList.toggle('scrolled', window.scrollY > 20), { passive: true });
    $$('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
      const targetId = link.getAttribute('href').slice(1);
      let target;
      try { target = document.getElementById(decodeURIComponent(targetId)); } catch { return; }
      if (!target) return;
      event.preventDefault();
      if (link.classList.contains('skip-link')) target.focus({preventScroll:true});
      target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', link.getAttribute('href'));
    }));
  }

  function setupProgressAndReveal() {
    const progress = $('#progress');
    const update = () => {
      if (!progress) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`;
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      $$('.reveal').forEach(element => element.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }), { threshold: .08, rootMargin: '0px 0px -4% 0px' });
    $$('.reveal').forEach(element => observer.observe(element));
  }

  function setupSearch() {
    if (document.documentElement.dataset.cbSearchReady === 'true') return;
    const modal = $('#search-modal');
    const input = $('#global-search');
    const resultBox = $('#search-results');
    const openButton = $('#search-open');
    const closeButton = $('#search-close');
    if (!modal || !input || !resultBox) return;
    // Le dictionnaire peut être prêt avant DOMContentLoaded : récupérer aussi le corpus déjà exposé.
    let glossary = Array.isArray(window.cafeBeninDictionary) ? window.cafeBeninDictionary : [];
    let activeIndex = -1;
    let opener = null;
    const sectionRecords = () => $$('section[id]').map(section => ({
      id: section.id,
      type: 'Section',
      title: $('h1, h2', section)?.textContent?.replace(/\s+/g, ' ').trim() || section.id,
      description: section.textContent.replace(/\s+/g, ' ').trim().slice(0, 190)
    }));
    const filters = document.createElement('div');
    filters.className = 'cb-search-filters';
    const field = (label, values, selected) => {
      const wrap = document.createElement('label'); wrap.textContent = label + ' ';
      const control = document.createElement('select'); control.className = 'cb-search-filter';
      values.forEach(([value, title]) => { const option = new Option(title, value); control.add(option); });
      control.value = selected; wrap.append(control); filters.append(wrap); return control;
    };
    const locale = field(english ? 'Result language' : 'Langue des résultats', [
      ['', english ? 'All languages' : 'Toutes les langues'], ['fr', 'Français'], ['en', 'English']
    ], english ? 'en' : 'fr');
    const area = field(english ? 'Section' : 'Porte', [
      ['', english ? 'All sections' : 'Toutes les portes'], ['apprendre', english ? 'Learn' : 'Apprendre'],
      ['benin-afrique', english ? 'Benin and Africa' : 'Bénin et Afrique'], ['donnees', english ? 'Data' : 'Données'],
      ['pratiquer', english ? 'Practice' : 'Pratiquer'], ['projet', english ? 'Project' : 'Projet']
    ], '');
    locale.id = 'cb-search-language'; area.id = 'cb-search-section';
    resultBox.before(filters);
    let corpusState = 'idle';
    const loadCorpus = () => {
      if (corpusState === 'loading' || corpusState === 'ready') return;
      corpusState = 'loading';
      loadScript('site-search.js?v=4').then(() => {
        if (!Array.isArray(window.CAFE_SITE_SEARCH)) throw Error('missing search corpus');
        corpusState = 'ready'; searchIndex = null; draw();
      }).catch(() => { corpusState = 'failed'; searchIndex = null; draw(); });
    };
    const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const makeResult = (item, snippet) => {
      const link = document.createElement('a');
      link.className = 'search-result';
      link.href = item.href || `#${item.id}`;
      link.dataset.searchResult = 'true';
      const type = document.createElement('small'); type.textContent = item.type;
      const title = document.createElement('b'); title.textContent = item.title;
      const description = document.createElement('span'); description.textContent = snippet || item.description;
      link.append(type, title, description);
      link.addEventListener('click', close);
      return link;
    };
    // Index construit une seule fois (invalidé à l'arrivée du dictionnaire) :
    // auparavant, pages, sections, records et vocabulaire étaient reconstruits à chaque frappe.
    const stemToken = token => token.length > 4 ? token.replace(/(es|s|e|er|ant|ent|tion)$/, '') : token;
    const escapeRe = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const STOPWORDS = new Set(['le', 'la', 'les', 'de', 'des', 'du', 'un', 'une', 'et', 'ou', 'en', 'au', 'aux', 'ce', 'cette', 'pour', 'sur', 'avec', 'sans', 'est', 'sont', 'comment', 'pourquoi', 'quelle', 'quel', 'quoi', 'combien', 'the', 'an', 'of', 'in', 'on', 'to', 'and', 'or', 'is', 'how', 'why', 'with', 'what']);
    const distance1 = (a, b) => {
      if (a === b) return true;
      const la = a.length, lb = b.length;
      if (Math.abs(la - lb) > 1) return false;
      if (la === lb) {
        let diff = 0;
        for (let i = 0; i < la; i++) if (a[i] !== b[i]) diff++;
        if (diff === 1) return true;
        for (let i = 0; i < la - 1; i++) {
          if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(0, i) === b.slice(0, i) && a.slice(i + 2) === b.slice(i + 2)) return true;
        }
        return false;
      }
      const [short, long] = la < lb ? [a, b] : [b, a];
      let i = 0, j = 0, skips = 0;
      while (i < short.length && j < long.length) {
        if (short[i] === long[j]) { i++; j++; }
        else { skips++; j++; if (skips > 1) return false; }
      }
      return true;
    };
    let searchIndex = null;
    const buildSearchIndex = () => {
      const home = [
        {href:'en.html',title:'Café Bénin in English',description:'Coffee chapters, Benin and the practical tools.',lang:'en',hub:'index',type:'Page'},
        {href:'plan-du-site.html',title:'Plan du site',description:'Retrouver toutes les pages de Café Bénin.',lang:'fr',hub:'index',type:'Page'},
        {href:'dictionnaire.html',title:'Dictionnaire du café',description:'Termes, catégories et définitions.',lang:'fr',hub:'apprendre',type:'Dictionnaire'}
      ];
      const pages = (Array.isArray(window.CAFE_SITE_SEARCH) ? window.CAFE_SITE_SEARCH : home).map(page => ({
        ...page, titleNorm: normalize(page.title), summaryNorm: normalize(`${page.title} ${page.description}`),
        passages: (page.p || []).map(([heading, t, id]) => [heading, t, id, normalize(`${heading} ${t}`)]),
        type: `${page.lang.toUpperCase()} · ${page.type === 'chapitre' ? english ? 'Chapter' : 'Chapitre' : 'Page'}`
      }));
      const local = sectionRecords().map(item => ({ ...item, lang: english ? 'en' : 'fr', hub: '' }));
      const words = glossary.map(item => ({ ...item, lang: 'fr', hub: 'apprendre', id: 'dictionnaire', href: 'dictionnaire.html?q=' + encodeURIComponent(item.term), type: `FR · ${item.category || 'Dictionnaire'}`, title: item.term, description: item.definition }));
      const records = [...pages, ...local, ...words];
      const vocabulary = [...new Set(records.flatMap(item => normalize(`${item.title} ${item.type}`).split(/[^a-z0-9]+/).filter(word => word.length >= 5)))];
      return { records, vocabulary };
    };
    const draw = () => {
      const query = normalize(input.value.trim());
      if (!searchIndex) searchIndex = buildSearchIndex();
      const { records: all, vocabulary } = searchIndex;
      const records = all.filter(item => (!locale.value || item.lang === locale.value) && (!area.value || item.hub === area.value));
      const queryTokens = query.split(/[^a-z0-9]+/).filter(token => token.length >= 2 && !STOPWORDS.has(token));
      // Tolérance de frappe bornée : distance 1 (substitution, ajout, retrait, inversion),
      // uniquement pour un mot d'au moins 5 lettres sans aucune correspondance,
      // et seulement si un seul candidat du vocabulaire de l'index convient.
      const corrections = [];
      const typoCache = new Map();
      const correctToken = token => {
        if (token.length < 5) return null;
        if (!typoCache.has(token)) {
          const candidates = vocabulary.filter(word => distance1(token, word));
          typoCache.set(token, candidates.length === 1 ? candidates[0] : null);
        }
        return typoCache.get(token);
      };
      const tests = new Map(queryTokens.map(token => [token, new RegExp(`\\b${escapeRe(stemToken(token))}`)]));
      const scoreItem = (item, requireAll, allowTypo) => {
        const haystack = item.summaryNorm || normalize(`${item.title} ${item.description} ${item.type}`);
        const titleNorm = item.titleNorm || normalize(item.title);
        let snippet = '';
        const exact = query && titleNorm === query ? 6 : 0;
        const starts = query && titleNorm.startsWith(query) ? 4 : 0;
        if (!queryTokens.length) return { item, score: exact + starts + (query && haystack.includes(query) ? 1 : 0) };
        let score = exact + starts;
        let covered = 0;
        for (const token of queryTokens) {
          let re = tests.get(token);
          if (re.test(titleNorm)) { score += 3; covered += 1; if (titleNorm === token) score += 2; continue; }
          if (re.test(haystack)) { score += 1; covered += 1; continue; }
          const passage = item.passages?.find(row => re.test(row[3]));
          if (passage) { covered += 1; score += .6; if (!snippet) snippet = `${passage[0] ? passage[0] + ': ' : ''}${passage[1]}`; continue; }
          if (allowTypo) {
            const fixed = correctToken(token);
            if (fixed) {
              re = new RegExp(`\\b${escapeRe(stemToken(fixed))}`);
              if (re.test(titleNorm)) {
                score += 1.5; covered += 1;
                if (!corrections.some(c => c.from === token)) corrections.push({ from: token, to: fixed });
              } else if (re.test(haystack)) {
                score += 0.5; covered += 1;
                if (!corrections.some(c => c.from === token)) corrections.push({ from: token, to: fixed });
              }
            }
          }
        }
        if (requireAll && covered < queryTokens.length) return { item, score: exact + starts };
        if (covered) score += covered * 2;
        return { item, score, snippet };
      };
      let fallbackUsed = false;
      let ranked = records.map(item => scoreItem(item, true, true)).filter(entry => !query || entry.score > 0);
      if (query && !ranked.length && queryTokens.length > 1) {
        // Repli souple : au moins un mot correspond, les plus couverts d'abord.
        corrections.length = 0;
        ranked = records.map(item => scoreItem(item, false, true)).filter(entry => entry.score > 0);
        fallbackUsed = ranked.length > 0;
      }
      ranked = ranked.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, locale.value || (english ? 'en' : 'fr'))).slice(0, 12);
      resultBox.replaceChildren();
      activeIndex = -1;
      if (corpusState === 'loading' || corpusState === 'failed') {
        const notice = document.createElement('p'); notice.className = 'search-empty';
        notice.textContent = corpusState === 'loading' ? (english ? 'Loading the site index…' : 'Chargement de l’index du site…') :
          (english ? 'The full index is unavailable. Only a few results are shown.' : 'L’index complet est indisponible. Seuls quelques résultats sont affichés.');
        resultBox.append(notice);
      }
      if (fallbackUsed) {
        const note = document.createElement('p');
        note.className = 'search-empty';
        note.textContent = english ? 'No results contain all these words. Here are the closest matches.' : 'Aucun résultat ne contient tous ces mots ; voici les plus proches.';
        resultBox.append(note);
      } else if (corrections.length) {
        const note = document.createElement('p');
        note.className = 'search-empty';
        note.textContent = (english ? 'Adjusted search: ' : 'Recherche ajustée : ') + corrections.map(c => `« ${c.from} » → « ${c.to} »`).join(', ') + '.';
        resultBox.append(note);
      }
      if (!window.cafeBeninDictionary && document.documentElement.dataset.cbDictLoading === 'true') {
        const loadingNote = document.createElement('p');
        loadingNote.className = 'search-empty';
        loadingNote.textContent = english ? 'Loading the French glossary…' : 'Chargement du dictionnaire…';
        resultBox.append(loadingNote);
      }
      if (!ranked.length) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = english ? 'No results. Try Arabica, grinding or fermentation.' : 'Aucun résultat. Essayez un terme comme « Arabica », « mouture » ou « fermentation ». ';
        resultBox.append(empty);
        return;
      }
      ranked.forEach(({ item, snippet }) => resultBox.append(makeResult(item, snippet)));
    };
    const close = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
      opener?.focus();
    };
    const open = () => {
      opener = document.activeElement;
      loadCorpus();
      if (locale.value !== 'en') ensureDictionary();
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
      draw();
      input.focus();
      input.select();
    };
    if (openButton) openButton.onclick = open;
    if (closeButton) closeButton.onclick = close;
    document.documentElement.dataset.cbSearchReady = 'true';
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    input.addEventListener('input', draw);
    locale.addEventListener('change', () => { if (locale.value !== 'en') ensureDictionary(); draw(); });
    area.addEventListener('change', draw);
    $('#hero-search-form')?.addEventListener('submit', event => {
      event.preventDefault();
      input.value = $('#hero-search').value;
      open();
    });
    input.addEventListener('keydown', event => {
      const results = $$('[data-search-result]', resultBox);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        activeIndex = event.key === 'ArrowDown' ? Math.min(activeIndex + 1, results.length - 1) : Math.max(activeIndex - 1, 0);
        results[activeIndex]?.focus();
      }
      if (event.key === 'Enter' && results.length) results[Math.max(0, activeIndex)]?.click();
    });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); open(); }
      if (event.key === 'Escape' && modal.classList.contains('open')) close();
    });
    modal.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const items = $$('input, select, button, a[href]', modal).filter(item => !item.hidden);
      if (!items.length) return;
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.addEventListener('cafeb:dictionary-ready', event => { glossary = Array.isArray(event.detail) ? event.detail : []; searchIndex = null; draw(); });
    draw();
  }

  function setupBot() {
    const form = $('#bot-form');
    const log = $('#bot-log');
    if (!form || !log) return;
    const append = (role, message, links = []) => {
      const bubble = document.createElement('div');
      bubble.className = `chat ${role}`;
      const meta = document.createElement('small'); meta.textContent = role === 'user' ? 'Vous' : 'Assistant documentaire';
      const text = document.createElement('p'); text.textContent = message;
      bubble.append(meta, text);
      if (links.length) {
        const related = document.createElement('p'); related.className = 'chat-links';
        links.forEach(link => { const anchor = document.createElement('a'); anchor.href = link.href; anchor.textContent = link.label; related.append(anchor); });
        bubble.append(related);
      }
      log.append(bubble);
      log.scrollTop = log.scrollHeight;
      return bubble;
    };
    const initAssistantUi = () => {
      const assistant = window.cafeBeninLocal;
      if (!assistant || form.dataset.ready) return;
      form.dataset.ready = 'true';
      const note = document.createElement('p'); note.className = 'local-assistant-note'; note.textContent = 'Assistant de recherche local : réponses documentaires immédiates, sans compte ni clé API.';
      const suggestions = document.createElement('div'); suggestions.className = 'bot-suggestions';
      assistant.suggestions.forEach(question => {
        const button = document.createElement('button'); button.type = 'button'; button.textContent = question;
        button.addEventListener('click', () => { $('#bot-input').value = question; form.requestSubmit(); });
        suggestions.append(button);
      });
      form.before(note, suggestions);
    };
    if (!form.dataset.bound) {
      form.dataset.bound = 'true';
      form.addEventListener('submit', event => {
        event.preventDefault();
        const input = $('#bot-input');
        const question = input.value.trim();
        if (!question || question.length > 4000) return;
        input.value = '';
        append('user', question);
        const assistant = window.cafeBeninLocal;
        if (!assistant) return append('assistant', 'La recherche locale est indisponible. Actualisez la page puis réessayez.');
        const response = assistant.answer(question);
        if (response && response.pending && assistant.whenReady) {
          // Index de contenu encore en transit : bulle d'attente, puis réponse définitive à son arrivée.
          const bubble = append('assistant', response.reply, response.links || []);
          assistant.whenReady().then(() => {
            const settled = assistant.answer(question);
            const text = bubble.querySelector('p');
            if (text) text.textContent = settled.reply;
            const oldLinks = bubble.querySelector('.chat-links');
            if (oldLinks) oldLinks.remove();
            if (settled.links && settled.links.length) {
              const related = document.createElement('p'); related.className = 'chat-links';
              settled.links.forEach(link => { const anchor = document.createElement('a'); anchor.href = link.href; anchor.textContent = link.label; related.append(anchor); });
              bubble.append(related);
            }
            log.scrollTop = log.scrollHeight;
          });
          return;
        }
        append('assistant', response.reply, response.links || []);
      });
    }
    if (window.cafeBeninLocal) { initAssistantUi(); return; }
    // Chargement différé : l'assistant local et le relais de contact ne partent qu'à l'ouverture du panneau.
    const panel = form.closest('details');
    const loadAssistant = () => {
      if (document.documentElement.dataset.cbBotLoading === 'true') return;
      document.documentElement.dataset.cbBotLoading = 'true';
      loadScript('local-assistant.js').then(initAssistantUi).catch(() => {});
      loadScript('ask-cafe.js?v=local-only-109').catch(() => {});
    };
    if (panel) panel.addEventListener('toggle', () => { if (panel.open) loadAssistant(); });
    else loadAssistant();
  }

  function setupRecommendation() {
    const form = $('#recommend-form');
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const output = $('#recommendation');
      const mood = $('#mood').value.trim();
      const preferences = $('#prefs').value.split(',').map(value => value.trim()).filter(Boolean);
      if (!mood || mood.length > 200) return;
      const run = () => { output.textContent = window.cafeBeninLocal?.recommend(mood, preferences) || 'Le conseil local est indisponible. Actualisez la page puis réessayez.'; };
      if (window.cafeBeninLocal) { run(); return; }
      output.textContent = 'Chargement du conseil local…';
      loadScript('local-assistant.js').then(run).catch(() => { output.textContent = 'Le conseil local est indisponible. Actualisez la page puis réessayez.'; });
    });
  }

  function setupBrewCalculator() {
    const calculator = $('#brew-calculator');
    const waterInput = $('#brew-water');
    const ratioInput = $('#brew-ratio');
    const coffeeOutput = $('#brew-coffee');
    const bloomOutput = $('#brew-bloom');
    if (!calculator || !waterInput || !ratioInput || !coffeeOutput || !bloomOutput) return;

    const update = () => {
      const water = Number(waterInput.value);
      const ratio = Number(ratioInput.value);
      if (!Number.isFinite(water) || water <= 0 || !Number.isFinite(ratio) || ratio < 15 || ratio > 18) {
        coffeeOutput.textContent = '—';
        bloomOutput.textContent = 'Saisissez une quantité d’eau positive. Plage testée : 100 à 1 500 g.';
        return;
      }

      const coffee = water / ratio;
      const formattedCoffee = coffee.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      coffeeOutput.textContent = formattedCoffee + ' g';
      const inRange = water >= 100 && water <= 1500;
      const caveat = inRange ? '' : ' Hors de la plage testée (100 à 1 500 g) : proportion indicative, à vérifier en pratique.';
      bloomOutput.textContent = 'Préinfusion indicative : ' + Math.round(coffee * 2) + ' g d’eau (environ deux fois la dose de café).' + caveat;
    };

    calculator.addEventListener('input', update);
    calculator.addEventListener('change', update);
    update();
  }

  function setupContribution() {
    const form = $('#comment-form');
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = $('#comment-name').value.trim();
      const email = $('#comment-email').value.trim();
      const message = $('#comment-content').value.trim();
      const status = $('#comment-status');
      if (!name || !email || !message) return;
      const subject = encodeURIComponent(`Contribution Café Bénin — ${name}`);
      const body = encodeURIComponent(`Nom : ${name}\nEmail : ${email}\n\nMessage :\n${message}`);
      const link = document.createElement('a');
      link.href = `mailto:cafebenin@outlook.com?subject=${subject}&body=${body}`;
      link.textContent = 'Ouvrir votre application e-mail';
      link.className = 'btn primary';
      status.replaceChildren(document.createTextNode('Votre message est prêt. '), link);
    });
  }


  function setupPWA() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = new URL('site.webmanifest', document.baseURI).href;
      document.head.append(link);
    }

    const header = $('#site-nav');
    const actions = $('.nav-actions', header || document);
    const status = document.createElement('div');
    status.className = 'pwa-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.hidden = true;
    if (header) header.insertAdjacentElement('afterend', status);
    else document.body.prepend(status);

    const showStatus = (message, action) => {
      status.replaceChildren();
      const text = document.createElement('span');
      text.textContent = message;
      status.append(text);
      if (action) status.append(action);
      status.hidden = false;
    };
    const installButton = document.createElement('button');
    installButton.type = 'button';
    installButton.className = 'pwa-install';
    installButton.textContent = english ? 'Install' : 'Installer';
    installButton.setAttribute('aria-label', english ? 'Install Café Bénin on this device' : 'Installer Café Bénin sur cet appareil');
    installButton.hidden = true;
    const installSlot = document.querySelector('.cb-r-footer-actions');
    (installSlot || actions)?.append(installButton);

    let installPrompt = null;
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      installPrompt = event;
      installButton.hidden = false;
    });
    installButton.addEventListener('click', async () => {
      if (!installPrompt) return;
      installButton.disabled = true;
      try {
        await installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        if (choice?.outcome === 'accepted') toast('Café Bénin a été ajouté à votre appareil.');
      } catch {
        toast('L’installation n’est pas disponible dans ce navigateur.');
      } finally {
        installPrompt = null;
        installButton.hidden = true;
        installButton.disabled = false;
      }
    });
    window.addEventListener('appinstalled', () => {
      installPrompt = null;
      installButton.hidden = true;
      toast('Application Café Bénin installée.');
    });

    const updateConnection = () => {
      if (!navigator.onLine) {
        status.dataset.updateReady = 'false';
        showStatus('Hors ligne : les pages et ressources déjà mises en cache restent disponibles.');
      } else if (status.dataset.updateReady !== 'true') {
        status.hidden = true;
        status.replaceChildren();
      }
    };
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    updateConnection();

    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloading) {
        reloading = true;
        location.reload();
      }
    });

    const revealUpdate = registration => {
      if (!registration.waiting || !navigator.serviceWorker.controller) return;
      status.dataset.updateReady = 'true';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pwa-update';
      button.textContent = 'Mettre à jour';
      button.addEventListener('click', () => registration.waiting?.postMessage({ type: 'SKIP_WAITING' }));
      showStatus('Une nouvelle version de Café Bénin est prête.', button);
      status.dataset.updateReady = 'true';
    };

    const workerUrl = new URL('sw.js', document.baseURI);
    const scopeUrl = new URL('./', document.baseURI);
    navigator.serviceWorker.register(workerUrl.href, { scope: scopeUrl.pathname })
      .then(registration => {
        revealUpdate(registration);
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed') revealUpdate(registration);
          });
        });
      })
      .catch(() => {
        // L'application reste utilisable en ligne même si le navigateur bloque le service worker.
      });
  }

  function setupChapterAids() {
    // Chapitres : boutons pour déplier / replier toutes les rubriques.
    const english = /^(en)(?:-|$)/i.test(document.documentElement.lang);
    const accs = $$('details.acc');
    if (accs.length >= 2) {
      const bar = document.createElement('div');
      bar.className = 'acc-actions';
      const openAll = document.createElement('button');
      openAll.type = 'button'; openAll.className = 'btn'; openAll.textContent = english ? 'Expand all' : 'Tout déplier';
      const closeAll = document.createElement('button');
      closeAll.type = 'button'; closeAll.className = 'btn'; closeAll.textContent = english ? 'Collapse all' : 'Tout replier';
      openAll.addEventListener('click', () => accs.forEach(d => { d.open = true; }));
      closeAll.addEventListener('click', () => accs.forEach(d => { d.open = false; }));
      bar.append(openAll, closeAll);
      accs[0].parentNode.insertBefore(bar, accs[0]);
    }
    // Retour en haut de page, sans gêner le bouton Préférences cookies.
    const top = document.createElement('button');
    top.type = 'button'; top.className = 'back-to-top'; top.textContent = '↑';
    top.setAttribute('aria-label', english ? 'Back to top' : 'Retour en haut de page');
    const footer = $('.footer');
    if (footer) footer.after(top); else document.body.append(top);
    const onScroll = () => top.classList.toggle('show', window.scrollY > window.innerHeight * 1.5);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }));
  }

  function setupImageFallbacks() {
    $$('img').forEach(image => image.addEventListener('error', () => {
      const container = image.closest('figure, .card-media, .big-image, .visual-card, .field-card, .hero-media') || image.parentElement;
      container?.classList.add('image-unavailable');
      image.setAttribute('aria-hidden', 'true');
      image.alt = '';
    }, { once: true }));
  }

  function setupCafeBotHash() {
    // Le menu mobile pointe vers index.html#cafebot : ouvrir l'accordéon CaféBot correspondant.
    const openFromHash = () => {
      if (location.hash !== '#cafebot') return;
      const details = $('#cafebot details');
      if (details && !details.open) details.open = true;
    };
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }

  function setYear() { for (const year of $$('#year, [data-cb-year]')) year.textContent = new Date().getFullYear(); }

  const init = () => {
    if (document.documentElement.dataset.cbAppReady === 'true') return;
    document.documentElement.dataset.cbAppReady = 'true';
    setCanonical();
    setupTheme();
    setupNavigation();
    setupProgressAndReveal();
    setupSearch();
    setupPWA();
    setupBot();
    setupRecommendation();
    setupBrewCalculator();
    setupContribution();
    setupChapterAids();
    setupCafeBotHash();
    setupImageFallbacks();
    setYear();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

;(function(){var s=document.createElement("script");s.src="dessins.js?v=3";s.defer=true;document.head.appendChild(s)})();
;(function(){function m(){var f=document.querySelector("footer");if(f&&!document.getElementById("footer-contact")){var d=document.createElement("div");d.className="container contact-row";d.id="footer-contact";d.innerHTML='<p class="contact-title">Contact</p><p class="contact-links"><a class="contact-mail" data-u="cafebenin" data-d="outlook.com" href="sources.html#contact">cafebenin [arobase] outlook.com</a><a href="https://www.tiktok.com/@cafedubenin" target="_blank" rel="noopener noreferrer">TikTok @cafedubenin</a><a href="sources.html#contact">Page Contact</a></p>';var r=f.querySelector(".support-row");if(r)f.insertBefore(d,r);else f.appendChild(d)}var c=document.getElementById("contribuer");if(c&&!document.getElementById("contact")){var t=document.createElement("section");t.id="contact";t.className="page-section";t.innerHTML='<h2>Contact</h2><p>Pour une question, une correction ou une proposition de partenariat, écrivez à l’éditeur de Café Bénin. Réponse selon disponibilité, sans délai garanti.</p><ul class="contact-list"><li>E-mail : <a class="contact-mail" data-u="cafebenin" data-d="outlook.com" href="#contact">cafebenin [arobase] outlook.com</a></li><li>TikTok : <a href="https://www.tiktok.com/@cafedubenin" target="_blank" rel="noopener noreferrer">@cafedubenin</a></li></ul><p class="small-note">Aucune donnée personnelle n’est collectée par ce bloc : ce sont de simples liens.</p>';c.parentNode.insertBefore(t,c);if(location.hash==="#contact")t.scrollIntoView()}document.querySelectorAll("a.contact-mail[data-u]").forEach(function(a){var e=a.dataset.u+"@"+a.dataset.d;a.href="mailto:"+e;a.textContent=e})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",m,{once:true});else m()})();

/* ouvre le bloc des références quand on suit un renvoi (#ref-...) */
(function(){function o(){var h=location.hash;if(!h)return;var e=document.getElementById(h.slice(1));var d=e&&e.closest&&e.closest("details");while(d){d.open=true;d=d.parentElement&&d.parentElement.closest("details")}if(e)e.scrollIntoView()}
addEventListener("hashchange",o);addEventListener("DOMContentLoaded",o);document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(a)setTimeout(o,0)})})();

/* icônes SVG locales sur les boutons principaux (aucun texte retiré, aucune requête externe) */
(function(){
var P={download:'<path d="M12 4v10m0 0l-4-4m4 4l4-4M5 19h14"/>',save:'<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',trash:'<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10 11v6M14 11v6"/>',reset:'<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>',mail:'<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',book:'<path d="M5 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',up:'<path d="M6 14l6-6 6 6"/>',down:'<path d="M6 10l6 6 6-6"/>',left:'<path d="M19 12H5m0 0l5-5m-5 5l5 5"/>',right:'<path d="M5 12h14m0 0l-5-5m5 5l-5 5"/>'};
var R=[[/^Exporter/i,'download'],[/^Enregistrer/i,'save'],[/^(Effacer|Vider)/i,'trash'],[/^Réinitialiser/i,'reset'],[/^(Préparer le courriel|Envoyer)/i,'mail'],[/^Marquer comme lu/i,'check'],[/^(Contribuer|Proposer)/i,'plus'],[/^Lire /i,'book'],[/^Rechercher$/i,'search'],[/^Tout replier/i,'up'],[/^Tout déplier/i,'down'],[/^Étape précédente/i,'left'],[/^Étape suivante/i,'right']];
function go(){
 if(!document.getElementById('ico-style')){var s=document.createElement('style');s.id='ico-style';s.textContent='.btn .ico{width:1.1em;height:1.1em;margin-inline-end:.45em;vertical-align:-.2em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}@media print{.btn .ico{display:none}}';document.head.appendChild(s)}
 document.querySelectorAll('button.btn,a.btn').forEach(function(b){
  if(b.querySelector('.ico'))return;var t=(b.textContent||'').trim();
  for(var i=0;i<R.length;i++){if(R[i][0].test(t)){b.insertAdjacentHTML('afterbegin','<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+P[R[i][1]]+'</svg>');break}}
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

;(function(){
const ICONS = {
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7.5 15h9"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3.2 3.2 0 0 1 0 6M18 14a6 6 0 0 1 3 6"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  scale: '<path d="M12 3v18M6 21h12M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  download: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  mail: '<path d="M3 6h18v12H3zM3 7l9 6 9-6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M13 16V7M18 16v-8"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5M3 17.5L12 22l9-4.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  step: '<circle cx="12" cy="12" r="9"/><path d="M10 8l4 4-4 4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
};
const RULES = [
  [/confidential|privacy|donn[ée]es perso|vie priv|rgpd|cookie|s[ée]curit|security|data protection/i, "lock"],
  [/mention|l[ée]gal|terms|conditions|licen|droit|law|regul|r[ée]glement|juridic|consent|consentement|autoris|ethic|[ée]thique/i, "scale"],
  [/risque|risk|alert|attention|erreur|error|probl[eè]me|problem|danger|warning|limite|limit|avertiss|non[- ]confo/i, "alert"],
  [/contact|courriel|email|e-mail|signaler|report/i, "mail"],
  [/outil|tool|calcul|g[ée]n[ée]rat|export|import|lab\b|atelier|workshop|studio/i, "tool"],
  [/t[ée]l[ée]charg|download|sauvegard|brouillon|draft|backup/i, "download"],
  [/mod[èe]le|template|document|fiche|sheet|protocole|protocol|rapport|report|formulaire|form\b|lettre|letter|checklist|liste|list\b|crf|sop/i, "file"],
  [/m[ée]thod|[ée]tape|step|parcours|path|processus|process|flux|workflow|plan\b|how it works|comment/i, "list"],
  [/gloss|lexique|d[ée]finition|ressource|resource|r[ée]f[ée]rence|source|bibliograph|cite|citation|sommaire|guide|module|campus|formation|training|cours|learn|appren/i, "book"],
  [/cherch|search|recherche|trouver|find|explor/i, "search"],
  [/afrique|africa|b[ée]nin|carte|map|juridiction|jurisdiction|r[ée]gion|pays|country|ouest|west/i, "map"],
  [/statist|chiffre|donn[ée]e|data|r[ée]sultat|result|analyse|analysis|suivi|progress|tableau de bord|dashboard|monitor|mesure|score/i, "chart"],
  [/essai|trial|[ée]tude|study|conception|design|phase|sc[ée]nario|scenario|cas\b|case|exemple|example/i, "flask"],
  [/r[ôo]le|role|[ée]quipe|team|investig|auteur|author|qui |who|public|audience|participant|patient|about|propos/i, "users"],
  [/statut|status|version|historique|history|date|calendrier|schedule|veille|watch|actualit|news/i, "clock"],
  [/conseil|astuce|tip|id[ée]e|why|pourquoi|principe|principle|objectif|goal|vision/i, "bulb"],
  [/niveau|level|catalogue|catalog|biblioth|librar|collection|th[èe]me|topic|cat[ée]gor|domaine|domain/i, "layers"],
  [/faq|question|aide|help|support/i, "help"],
  [/qualit|quality|exigence|bonne|good|best|excellence|valid|v[ée]rif|check/i, "shield"],
  [/accueil|home|start|commenc|d[ée]marr|bienvenue|welcome|orient/i, "compass"],
];
function iconFor(text, tag) {
  for (const [re, name] of RULES) if (re.test(text)) return name;
  return tag === "H1" ? "compass" : tag === "H2" ? "info" : "star";
}
function build() {
  const svg = (inner) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${inner}</svg>`)}")`;
  let css = '[data-hico]::before{content:"";display:inline-block;width:.95em;height:.95em;margin-inline-end:.45em;vertical-align:-.1em;background:currentColor;opacity:.72;-webkit-mask:var(--hico) center/contain no-repeat;mask:var(--hico) center/contain no-repeat}h1[data-hico]::before{width:.8em;height:.8em;vertical-align:-.04em}h3[data-hico]::before{width:.9em;height:.9em}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}td,th,time,output{font-variant-numeric:tabular-nums}main img{outline:1px solid rgba(0,0,0,.1);outline-offset:-1px}@media (prefers-reduced-motion:no-preference){:where(button,.btn){transition-property:scale,color,background-color,border-color,box-shadow,transform,opacity;transition-duration:150ms;transition-timing-function:ease-out}}@media (prefers-reduced-motion:no-preference){button:not(:disabled):active,a.btn:active,.btn:not(:disabled):active{scale:.96}}@media print{[data-hico]::before{display:none}}[data-hico-block]::before{float:left;margin-top:.15em}';
  for (const [name, inner] of Object.entries(ICONS)) css += `[data-hico="${name}"]{--hico:${svg(inner)}}`;
  return css;
}
const LEAF = "p,span,div,label,dt,legend,small,li";
function leafIcon(el, text) {
  if (/^(étape|etape|step)\s*\d/i.test(text)) return "step";
  if (/^(aucun|aucune|pas de |rien |no |nothing|not found)/i.test(text) && text.length < 160) return "inbox";
  if (/^(vérifié|verified|termin|complet|valid[ée]|réussi|ok\b|passed)/i.test(text) && text.length < 30) return "check";
  const cls = typeof el.className === "string" ? el.className : "";
  if (/uppercase/.test(cls) && /tracking/.test(cls) && text.length < 48) return iconFor(text, "H2");
  return null;
}
function applyLeaves(scope) {
  scope.querySelectorAll(LEAF).forEach(function(el){
    if (el.hasAttribute("data-hico") || el.children.length > 0 || el.closest("[role=dialog],[aria-modal],nav,button,a,summary,[data-no-ico]")) return;
    if (el.querySelector("svg") || (el.previousElementSibling&&el.previousElementSibling.tagName) === "svg") return;
    const text = (el.textContent || "").trim();
    if (!text) return;
    const n = leafIcon(el, text);
    if (n) el.setAttribute("data-hico", n);
  });
  scope.querySelectorAll("[role=alert],[role=status]").forEach(function(el){
    if (el.hasAttribute("data-hico") || el.querySelector("svg") || el.closest("[data-no-ico]") || (el.textContent || "").trim().length < 3) return;
    el.setAttribute("data-hico", "info");
    el.setAttribute("data-hico-block", "");
  });
}

function hoverOnly(){
  try{
    for(var si=0;si<document.styleSheets.length;si++){
      var sh=document.styleSheets[si],rules;
      try{rules=sh.cssRules}catch(e){continue}
      if(!rules||sh.ownerNode&&sh.ownerNode.id==="heading-icons")continue;
      for(var i=rules.length-1;i>=0;i--){
        var r=rules[i];
        if(r.type===1&&/:hover/.test(r.selectorText)){
          var css=r.cssText;
          try{sh.deleteRule(i);sh.insertRule("@media (hover:hover){"+css+"}",i)}catch(e){}
        }
      }
    }
  }catch(e){}
}
function apply() {
  const scope = document.querySelector("main") || document.body;
  scope.querySelectorAll("h1,h2,h3").forEach(function(h){
    if (h.hasAttribute("data-hico") || h.closest("[role=dialog],[aria-modal],nav,[data-no-ico]")) return;
    const text = (h.textContent || "").trim();
    if (!text) return;
    h.setAttribute("data-hico", iconFor(text, h.tagName));
  });
  applyLeaves(scope);
}
function initHeadingIcons() {
  if (document.getElementById("heading-icons")) return;
  const style = document.createElement("style");
  style.id = "heading-icons";
  style.textContent = build();
  document.head.appendChild(style);
  hoverOnly(); window.addEventListener("load", hoverOnly);
  let queued = false;
  const run = function(){ queued = false; apply(); };
  const schedule = function(){ if (!queued) { queued = true; requestAnimationFrame(run); } };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  schedule();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initHeadingIcons); else initHeadingIcons();
})();

;(function(){
  var s=document.createElement("style");s.id="kit-home";
  s.textContent='.hero h1 span{font-style:italic;color:#f0b25c}.hero-cta{margin:0 0 1rem}.btn.gold{display:inline-flex;align-items:center;min-height:44px;padding:0 1.25rem;border-radius:12px;background:#e8a04c;color:#2a1a10;font-weight:700;text-decoration:none;border:0}.btn.gold:hover{background:#f0b25c;color:#2a1a10}.tiles .tile{padding:10px;border-radius:calc(var(--radius,12px) + 10px);background:#f3e6d8;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 2px -1px rgba(0,0,0,.06),0 2px 4px 0 rgba(0,0,0,.04);border-color:transparent}.tiles .tile img{border-radius:var(--radius,12px)}.tiles .tile .tile-text{border-radius:var(--radius,12px);background:#fff;margin-top:6px}@media (prefers-reduced-motion:no-preference){html.cb-anim .hero-text>*{animation:cb-rise .3s ease-out both}html.cb-anim .hero-text>:nth-child(2){animation-delay:.1s}html.cb-anim .hero-text>:nth-child(3){animation-delay:.2s}html.cb-anim .hero-text>:nth-child(4){animation-delay:.3s}html.cb-anim .hero-text>:nth-child(5){animation-delay:.4s}html.cb-anim .hero-text>:nth-child(6){animation-delay:.5s}}';
  document.head.appendChild(s);
})();

/* Liens de pied de page : soutien, offres, registre et politiques (ajout sans retrait). */
(() => {
  const L = [['registre-donnees.html','Registre des données'],['donnees-reutilisation.html','Collecte et réutilisation'],['propriete-intellectuelle.html','Propriété intellectuelle'],['conservation-securite.html','Conservation et sécurité']];
  const go = () => {
    const rgpd = document.querySelector('.footer a[href="rgpd.html"]');
    if (rgpd && !document.querySelector('.footer a[href="registre-donnees.html"]')) {
      let after = rgpd;
      for (const [h, t] of L) { const a = document.createElement('a'); a.href = h; a.textContent = t; const sep = document.createElement('span'); sep.setAttribute('aria-hidden', 'true'); sep.textContent = ' · '; after.after(sep, a); after = a; }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

;(() => {
  const enable = () => {
    const trigger = document.querySelector('[data-cb-print]');
    if (!trigger || !document.querySelector('.cb-r-print-sheet')) return;
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      document.documentElement.classList.add('cb-r-print-brief');
      try { window.print(); } finally { document.documentElement.classList.remove('cb-r-print-brief'); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enable, { once:true }); else enable();
})();

;(() => {
  const selectDaily = () => {
    const items = [...document.querySelectorAll('#repere-du-jour li')];
    if (!items.length) return;
    const today = new Date();
    const dayNumber = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
    items.forEach((item, ix) => { item.hidden = ix !== (dayNumber % items.length); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', selectDaily, { once: true }); else selectDaily();
})();

;(() => {
  const activate = () => {
    const quiz = document.querySelector('[data-cb-quiz]');
    if (!quiz) return;
    const form = quiz.querySelector('form');
    const feedback = form.querySelector('.cb-r-quiz-status');
    const key = 'cb-quiz-score:' + quiz.dataset.cbQuiz;
    const write = text => { feedback.textContent = text; };
    const source = () => [...form.querySelectorAll('fieldset')];
    form.querySelectorAll('button').forEach(button => { button.disabled = false; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const entries = new FormData(form);
      const marked = source();
      if ([...entries].length !== marked.length) { write('Choisissez une réponse pour chaque question.'); return; }
      let score = 0;
      marked.forEach((group, i) => {
        const ok = entries.get(`repere-${i}`) === String(i);
        group.classList.toggle('cb-r-quiz-correct', ok);
        group.classList.toggle('cb-r-quiz-retry', !ok);
        const message = group.querySelector('.cb-r-quiz-mark') || document.createElement('strong');
        message.className = 'cb-r-quiz-mark';
        message.textContent = ok ? 'Correct' : 'À relire';
        group.append(message);
        if (ok) score++;
      });
      let saved = true;
      try { localStorage.setItem(key, String(score)); } catch { saved = false; }
      write(`Score : ${score} sur ${marked.length}. ${saved ? 'Score enregistré sur cet appareil.' : 'Le stockage local est indisponible.'}`);
    });
    form.addEventListener('reset', () => {
      try { localStorage.removeItem(key); } catch { /* not available */ }
      source().forEach(g => { g.classList.remove('cb-r-quiz-correct', 'cb-r-quiz-retry'); g.querySelector('.cb-r-quiz-mark')?.remove(); });
      write('Réponses et score effacés.');
    });
    try {
      const last = localStorage.getItem(key);
      if (last !== null && /^[0-3]$/.test(last)) write(`Dernier score sur cet appareil : ${last} sur 3.`);
    } catch { /* not available */ }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activate, { once:true }); else activate();
})();
