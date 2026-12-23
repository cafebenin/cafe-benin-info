import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(f, 'utf8');
const PAGES = ['index.html', 'compagnons-du-cafe.html', 'parcours-7-jours.html',
  'parcours-7-jours-en.html', 'carnet-terrain-benin.html', 'questions.html',
  'benin.html', 'anecdotes.html', 'atlas.html', 'recettes.html',
  ...fs.readdirSync('.').filter(f => /^chapitre-.+\.html$/.test(f))];

test('Accordéons : assets chargés sur les pages longues, carte non touchée', () => {
  assert.equal(PAGES.length, 30);
  for (const page of PAGES) {
    assert.match(read(page), /<link rel="stylesheet" href="accordeons\.css">/, page);
    assert.match(read(page), /<script src="accordeons\.js" defer><\/script>/, page);
  }
  assert.match(read('carte-benin.html'), /accordeons\.css/); assert.match(read('carte-benin.html'), /accordeons\.js/);
  const compteurs = JSON.parse(read('compteurs.json'));
  assert.deepEqual([compteurs.termes, compteurs.chapitres, compteurs.outils], [310, 10, 13]);
});

test('Accordéons : motif APG, hash, impression, reduced-motion, tout déplier/replier', () => {
  const js = read('accordeons.js');
  for (const needle of ['aria-expanded', 'aria-controls', 'Tout déplier la page', 'Tout replier la page',
    'hashchange', 'beforeprint', 'afterprint', 'prefers-reduced-motion',
    'ArrowDown', 'ArrowUp', 'setOpen(items[0], true)', 'cb-pill', 'cb-pilules-search', 'Explorer en pilules']) {
    assert.ok(js.includes(needle), needle);
  }
  const css = read('accordeons.css');
  assert.match(css, /@media print/);
  assert.match(css, /\.cb-acc-panel\[hidden\]\{display:block!important\}/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  const sw = read('sw.js');
  assert.match(sw, /cafe-benin-shell-v136/);
  assert.ok(sw.includes('./accordeons.css') && sw.includes('./accordeons.js'));
});

test('Lien Tochemeton : archive Wayback, plus de lien mort direct', () => {
  const page = read('creer-un-cafe-micro-budget.html');
  assert.ok(page.includes('https://web.archive.org/web/20251008164400/https://tochemeton.com/produit/nescafe-en-sachet-2g-carton-de-120-sachet/'));
  assert.doesNotMatch(page, /href="https:\/\/tochemeton\.com/);
});

/* cafe-benin-2026-12-20 */
