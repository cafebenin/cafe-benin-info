'use strict';
/* Présentation v2 : gabarit, nav directe, catalogue compact/grille. Zéro contenu supprimé. */
(() => {
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en') || /-en\.html$/.test(page);
  const catalogue = ['schemas.html','schemas-en.html','varietes.html','dictionnaire.html','outils.html','tools.html'].includes(page);
  document.body.dataset.gabarit = page === 'index.html' || page === 'en.html' ? 'accueil' : catalogue ? 'catalogue' : 'chapitre';

  /* Nav directe unique, remplace les libellés abstraits, liens existants seulement */
  const nav = document.querySelector('.nav-links');
  if (nav) {
    const links = en
      ? [['Learn','apprendre.html'],['Benin','benin.html'],['Diagrams','schemas-en.html'],['Varieties','varietes.html'],['Tools','outils.html'],['Dictionary','dictionnaire.html']]
      : [['Apprendre','apprendre.html'],['Bénin','benin.html'],['Schémas','schemas.html'],['Variétés','varietes.html'],['Outils','outils.html'],['Dictionnaire','dictionnaire.html']];
    nav.innerHTML = links.map(([label,href]) =>
      `<a href="${href}"${href===page?' aria-current="page"':''}>${label}</a>`).join('');
  }

  /* Varietes : compact par défaut, fiche complète dépliable */
  document.querySelectorAll('.cb-var-card').forEach(card => {
    card.classList.add('pv2-compact');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'pv2-toggle'; btn.setAttribute('aria-expanded','false');
    btn.textContent = en ? 'Show full sheet' : 'Voir la fiche complète';
    btn.addEventListener('click', () => {
      const open = card.classList.toggle('pv2-compact') === false;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? (en?'Hide details':'Masquer les détails') : (en?'Show full sheet':'Voir la fiche complète');
    });
    card.appendChild(btn);
  });

  /* Schemas : grille regroupée par catégorie, ordre et cartes inchangés */
  const cards = [...document.querySelectorAll('.cb-schema-card')];
  if (cards.length) {
    const parent = cards[0].parentElement;
    const grid = document.createElement('div'); grid.className = 'pv2-grid';
    parent.insertBefore(grid, cards[0]);
    const labels = {filiere:'Filière',botanique:'Botanique',culture:'Culture',transformation:'Transformation',degustation:'Dégustation',economie:'Économie',benin:'Bénin',sante:'Santé',histoire:'Histoire'};
    let last = null;
    cards.forEach(card => {
      const cat = card.dataset.category || '';
      if (cat !== last) {
        const h = document.createElement('h2'); h.className = 'pv2-group-title';
        h.textContent = labels[cat] || cat || (en?'Diagrams':'Schémas');
        grid.appendChild(h); last = cat;
      }
      grid.appendChild(card);
    });
  }
})();
