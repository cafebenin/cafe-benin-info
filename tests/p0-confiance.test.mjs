import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

const read = name => fs.readFileSync(name, 'utf8');
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const types = html => jsonLd(html).flatMap(d => (d['@graph'] || [d]).map(x => x['@type']));

test('P0 auteur-methode : auteur, méthode, limites et contacts publics seulement', () => {
  const html = read('auteur-methode.html');
  assert.match(html, /Kevin, médecin formé en oncologie clinique/);
  assert.match(html, /id="methode"/);
  assert.match(html, /id="relecture"/);
  assert.match(html, /kevingiscard93@outlook\.com/);
  assert.match(html, /instagram\.com\/kevin48life/);
  assert.match(html, /<time datetime="2026-12-16">/);
  assert.doesNotMatch(html, /formulaire de contact est suspendu/i);
});

test('P0 newsletter préparée : aucun envoi, aucune collecte, double opt-in expliqué, RSS actif', () => {
  for (const name of ['index.html', 'auteur-methode.html']) {
    const html = read(name);
    assert.match(html, /id="newsletter"/, name);
    assert.match(html, /double opt-in/i, name);
    assert.match(html, /aucune adresse n’est collectée/i, name);
    assert.match(html, /href="feed\.xml"/, name);
    // Aucun champ e-mail ni backend inventé dans la section newsletter.
    const section = html.slice(html.indexOf('id="newsletter"'));
    assert.doesNotMatch(section.slice(0, section.indexOf('</section>')), /type="email"|<form/i, name);
  }
});

test('P0 contact réactivé sur l’accueil', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /suspendu/i);
  assert.match(html, /Le contact est actif/);
  assert.match(html, /sources\.html#contribuer/);
  assert.match(html, /auteur-methode\.html#contact/);
});

test('P0 schema WebSite/Organization/Person accueil et auteur', () => {
  assert.ok(types(read('index.html')).includes('WebSite'));
  for (const name of ['index.html', 'auteur-methode.html']) {
    const found = types(read(name));
    assert.ok(found.includes('Organization'), name);
    assert.ok(found.includes('Person'), name);
  }
});

test('P0 sitemap et robots : auteur-methode déclarée, dates à jour', () => {
  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/cafe-benin\.pages\.dev\/auteur-methode<\/loc><lastmod>2026-12-16<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/cafe-benin\.pages\.dev\/<\/loc><lastmod>2026-12-16<\/lastmod>/);
  assert.match(read('robots.txt'), /Sitemap: https:\/\/cafe-benin\.pages\.dev\/sitemap\.xml/);
});

test('P0 nested-interactive : la carte SVG ne masque plus ses points interactifs', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /da-carte-svg"[^>]*role="img"/);
  assert.match(html, /da-carte-svg"[^>]*role="group"/);
});

test('P0 bandeaux mobile : consentement et langue dans le flux, jamais en surimpression', () => {
  const css = read('menu.css');
  assert.match(css, /@media\(max-width:720px\)\{[^}]*#cookie-banner,#lang-suggest\{position:static!important/);
});
