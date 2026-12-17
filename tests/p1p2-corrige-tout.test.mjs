import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

const read = name => fs.readFileSync(name, 'utf8');
const types = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap(m => { const d = JSON.parse(m[1]); return (d['@graph'] || [d]).map(x => x['@type']); });

test('P1 parcours 7 jours : 7 jours, quiz, progression locale, reset, pas de diplôme', () => {
  const html = read('parcours-7-jours.html');
  assert.equal((html.match(/data-day="jour-/g) || []).length, 7);
  assert.equal((html.match(/data-quiz/g) || []).length, 7);
  assert.match(html, /data-parcours="cb-parcours7-v1"/);
  assert.match(html, /data-reset-progress/);
  assert.match(html, /role="progressbar"/);
  assert.match(html, /pas un diplôme ni une certification/);
  assert.ok(types(html).includes('Course'));
  assert.match(html, /hreflang="en" href="https:\/\/cafe-benin\.pages\.dev\/parcours-7-jours-en"/);
  const js = read('p1p2.js');
  assert.match(js, /localStorage/);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon/);
  assert.match(read('p1p2.css'), /prefers-reduced-motion/);
});

test('P2 version EN courte du parcours, hreflang réciproque', () => {
  const html = read('parcours-7-jours-en.html');
  assert.match(html, /<html lang="en">/);
  assert.equal((html.match(/data-day="day-/g) || []).length, 7);
  assert.match(html, /hreflang="fr" href="https:\/\/cafe-benin\.pages\.dev\/parcours-7-jours"/);
  assert.match(html, /not a diploma or certification/);
});

test('P1 carnet terrain : protocole, modèle, aucun fait inventé', () => {
  const html = read('carnet-terrain-benin.html');
  assert.match(html, /le terrain béninois reste à documenter/);
  assert.match(html, /aucune adresse, aucune interview et aucun prix inventés/);
  assert.match(html, /id="modele-fiche"/);
  assert.match(html, /Consentement/);
  assert.match(html, /mailto:kevingiscard93@outlook\.com/);
  assert.match(html, /proposer-une-correction\.html/);
});

test('P1 série vidéo : préparée, pas publiée, Whisper relu', () => {
  const html = read('serie-video-compagnons.html');
  assert.match(html, /préparée, pas publiée/);
  assert.equal((html.match(/Storyboard :/g) || []).length, 7);
  assert.match(html, /Whisper/);
  assert.match(html, /relus mot à mot avant publication/);
  assert.doesNotMatch(html, /<video|youtube\.com|tiktok\.com/);
});

test('P1/P2 SEO partage : FAQ réelle, og:image:alt partout, partage sans tracker', () => {
  assert.ok(types(read('questions.html')).includes('FAQPage'));
  assert.ok(types(read('dictionnaire.html')).includes('DefinedTermSet'));
  for (const page of fs.readdirSync('.').filter(f => f.endsWith('.html') && f !== '404.html')) {
    assert.match(read(page), /og:image:alt/, page);
  }
  for (const page of ['index.html', 'debuter.html', 'benin.html', 'compagnons-du-cafe.html', 'dictionnaire.html', 'parcours-7-jours.html']) {
    assert.match(read(page), /data-share-page/, page);
    assert.match(read(page), /data-copy-link/, page);
  }
  assert.match(read('index.html'), /atlas-hero-living-coffee-web-1400\.webp 1400w/);
});

test('P2 PWA : nouvelles pages en cache shell v116, sitemap et plan à jour', () => {
  const sw = read('sw.js');
  assert.match(sw, /cafe-benin-shell-v116/);
  for (const page of ['parcours-7-jours.html', 'parcours-7-jours-en.html', 'carnet-terrain-benin.html', 'serie-video-compagnons.html', 'p1p2.css', 'p1p2.js']) {
    assert.ok(sw.includes(page), page);
  }
  const sitemap = read('sitemap.xml');
  for (const slug of ['parcours-7-jours', 'parcours-7-jours-en', 'carnet-terrain-benin', 'serie-video-compagnons']) {
    assert.match(sitemap, new RegExp(`<loc>https://cafe-benin\\.pages\\.dev/${slug}</loc><lastmod>2026-12-16</lastmod>`));
  }
  assert.match(read('plan-du-site.html'), /parcours-7-jours\.html/);
  assert.match(read('debuter.html'), /parcours-7-jours\.html/);
  assert.match(read('apprendre.html'), /parcours-7-jours\.html/);
  for (const page of ['parcours-7-jours.html', 'carnet-terrain-benin.html', 'serie-video-compagnons.html']) {
    assert.match(read(page), /<time datetime="2026-12-16">/, page);
    assert.match(read(page), /auteur-methode\.html/, page);
  }
});
