/* Café Bénin — « La Traversée du grain » : interactions de la couche DA.
   Aucune dépendance, aucun envoi réseau, aucune donnée personnelle.
   Respecte prefers-reduced-motion et l'interrupteur d'animations. */
(function () {
  'use strict';
  var sansAnim = function () {
    return document.documentElement.classList.contains('da-sans-anim') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* Révélation au scroll + compteurs animés une seule fois */
  var compteurs = function (racine) {
    racine.querySelectorAll('[data-da-compteur]').forEach(function (el) {
      var cible = parseInt(el.getAttribute('data-da-compteur'), 10);
      if (isNaN(cible)) return;
      if (sansAnim()) { el.textContent = cible; return; }
      var debut = null;
      if (el.textContent.trim() === String(cible)) return;
      var pas = function (t) {
        if (!debut) debut = t;
        var p = Math.min(1, (t - debut) / 1100);
        el.textContent = Math.round(cible * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    });
  };
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('da-motion-ready');
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('da-visible');
        compteurs(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.da-reveler, .da-section, .hero').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.da-reveler').forEach(function (el) { el.classList.add('da-visible'); });
    compteurs(document);
  }

  try { if (localStorage.getItem('cb-da-reduced-motion') === 'true') document.documentElement.classList.add('da-sans-anim'); } catch (_) {}

  /* Interrupteur d'animations */
  document.querySelectorAll('[data-da-anim-toggle]').forEach(function (bouton) {
    try { if (localStorage.getItem('cb-da-reduced-motion') === 'true') {
      document.documentElement.classList.add('da-sans-anim');
      bouton.setAttribute('aria-pressed', 'true');
      bouton.textContent = 'Animations : réduites';
    } } catch (_) {}
    bouton.addEventListener('click', function () {
      var off = document.documentElement.classList.toggle('da-sans-anim');
      try { localStorage.setItem('cb-da-reduced-motion', String(off)); } catch (_) {}
      bouton.setAttribute('aria-pressed', off ? 'true' : 'false');
      bouton.textContent = off ? 'Animations : réduites' : 'Réduire les animations';
      if (off) document.querySelectorAll('.da-reveler').forEach(function (el) { el.classList.add('da-visible'); });
    });
  });

  /* Carte du Bénin : fiches par lieu */
  var lieux = {
    natitingou: ['Ville · Atacora', 'Natitingou', 'Chef-lieu du département de l’Atacora, dans le nord-ouest. Ce repère situe le département ; il ne signale pas de production de café.'],
    parakou: ['Lieu · Borgou', 'Parakou', 'Carrefour du nord et du sud. Le dossier suit les flux de marchandises et la place du café dans les échanges régionaux.'],
    abomey: ['Lieu · Zou', 'Abomey', 'Capitale historique du Danxomè. Archives et mémoire des cultures de rente : distinguer ce qu’on sait de ce qu’on raconte.'],
    ganvie: ['Lieu · Lac Nokoué', 'Ganvié', 'La cité lacustre rappelle que le Bénin du café est aussi un Bénin de l’eau, des pirogues et des marchés flottants.'],
    cotonou: ['Lieu · Littoral', 'Cotonou', 'Porte d’entrée du pays et de ses échanges. Le dossier y suit les circuits de commercialisation et la consommation urbaine, documents à l’appui.'],
    portonovo: ['Lieu · Ouémé', 'Porto-Novo', 'Capitale politique, ville d’archives. Le dossier y cherche les traces écrites du café dans l’histoire béninoise.']
  };
  var ficheEtiquette = document.getElementById('da-fiche-etiquette');
  var ficheTitre = document.getElementById('da-fiche-titre');
  var ficheTexte = document.getElementById('da-fiche-texte');
  if (ficheTitre && ficheTexte) {
    var choisirLieu = function (id) {
      document.querySelectorAll('[data-da-lieu]').forEach(function (p) {
        p.setAttribute('aria-pressed', String(p.dataset.daLieu === id));
      });
      document.querySelectorAll('[data-da-pin]').forEach(function (pin) {
        pin.classList.toggle('da-actif', pin.dataset.daPin === id);
      });
      var lieu = lieux[id];
      if (!lieu) return;
      if (ficheEtiquette) ficheEtiquette.textContent = lieu[0];
      ficheTitre.textContent = lieu[1];
      ficheTexte.textContent = lieu[2];
    };
    document.querySelectorAll('[data-da-lieu]').forEach(function (p) {
      p.addEventListener('click', function () { choisirLieu(p.dataset.daLieu); });
    });
    choisirLieu('cotonou');
  }

  /* Laboratoire : calculateur de ratio d'extraction */
  var dose = document.getElementById('da-dose');
  var ratio = document.getElementById('da-ratio');
  if (dose && ratio) {
    var calculer = function () {
      var d = parseFloat(dose.value), r = parseFloat(ratio.value);
      var eau = Math.round(d * r);
      document.getElementById('da-dose-valeur').textContent = d + ' g';
      document.getElementById('da-ratio-valeur').textContent = '1 : ' + String(r).replace('.', ',');
      document.getElementById('da-eau').textContent = eau + ' ml';
      document.getElementById('da-tasses').textContent = Math.max(1, Math.round(eau / 150));
    };
    dose.addEventListener('input', calculer);
    ratio.addEventListener('input', calculer);
    calculer();
  }

  /* Schéma gingembre : gingérol → shogaol → zingérone */
  var schemaTexte = document.getElementById('da-schema-gingembre-texte');
  if (schemaTexte) {
    var etapes = {
      gingerol: '<strong>Gingérol — le frais.</strong> Piquant lumineux, notes citronnées. C’est la molécule dominante du rhizome frais râpé ou en lamelles.',
      shogaol: '<strong>Shogaol — le sec et le chaud.</strong> Le séchage et le chauffage transforment les gingérols en shogaols, plus piquants : la poudre de gingembre chauffe plus fort que le frais, à dose égale.',
      zingerone: '<strong>Zingérone — la cuisson longue.</strong> En cuisant longtemps, le piquant s’adoucit vers des notes plus rondes et sucrées. Le temps est un ingrédient.'
    };
    document.querySelectorAll('[data-da-etape]').forEach(function (bouton) {
      bouton.addEventListener('click', function () {
        document.querySelectorAll('[data-da-etape]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        bouton.setAttribute('aria-pressed', 'true');
        schemaTexte.innerHTML = etapes[bouton.getAttribute('data-da-etape')] || '';
      });
    });
  }

  /* Curseur de mélange café / chicorée */
  var melange = document.getElementById('da-melange');
  if (melange) {
    var majMelange = function () {
      var cafe = parseInt(melange.value, 10);
      var chicoree = 100 - cafe;
      document.getElementById('da-melange-valeur').textContent = cafe + ' % café · ' + chicoree + ' % chicorée';
      document.getElementById('da-melange-cafeine').textContent = cafe + ' %';
      document.getElementById('da-melange-acidite').textContent = cafe >= 70 ? 'Présente' : (cafe >= 40 ? 'Adoucie' : 'Très basse');
      document.getElementById('da-melange-rondeur').textContent = chicoree >= 70 ? 'Très ronde' : (chicoree >= 30 ? 'Ronde' : 'Café dominant');
    };
    melange.addEventListener('input', majMelange);
    majMelange();
  }

  /* Atlas des compagnons : filtres par famille */
  var filtres = document.querySelectorAll('[data-da-filtre]');
  if (filtres.length) {
    filtres.forEach(function (bouton) {
      bouton.addEventListener('click', function () {
        filtres.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        bouton.setAttribute('aria-pressed', 'true');
        var famille = bouton.getAttribute('data-da-filtre');
        document.querySelectorAll('.da-compagnon').forEach(function (carte) {
          carte.hidden = famille !== 'tout' && carte.getAttribute('data-da-famille') !== famille;
        });
      });
    });
  }
})();
