/* Café Bénin — motion additive : GSAP + ScrollTrigger (auto-hébergés, accueil)
   et grain de café three.js chargé uniquement sur clic explicite.
   Décoratif : contenu complet sans JS, sans GSAP et sans WebGL.
   prefers-reduced-motion, l'interrupteur DA et Save-Data coupent tout. */
(function () {
  'use strict';
  var reduced = function () {
    return document.documentElement.classList.contains('da-sans-anim') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  /* ---------- GSAP : sillon du grain + révélations en stagger ---------- */
  if (!reduced() && !saveData && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    var ctx = gsap.context(function () {
      var path = document.querySelector('.da-sillon path');
      if (path && path.getTotalLength) {
        var len = path.getTotalLength();
        gsap.fromTo(path,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
      }
      gsap.utils.toArray('.tiles .tile, .pm-card, .da-fiche-phare').forEach(function (el, i) {
        gsap.from(el, {
          y: 26, opacity: 0, duration: 0.65, ease: 'power3.out', delay: (i % 4) * 0.06,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    });
    document.querySelectorAll('[data-da-anim-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (document.documentElement.classList.contains('da-sans-anim')) ctx.revert();
      });
    });
  }

  /* ---------- three.js : grain 3D, opt-in seulement ---------- */
  var btn = document.querySelector('[data-cb-3d-open]');
  var stage = document.querySelector('[data-cb-3d-stage]');
  if (!btn || !stage) return;
  if (reduced() || saveData) { btn.hidden = true; return; }
  var started = false, raf = 0, renderer = null, visible = true;

  btn.addEventListener('click', function () {
    if (started) return;
    started = true;
    btn.disabled = true;
    btn.textContent = 'Chargement du grain 3D…';
    import('./vendor/three.module.min.js').then(function (THREE) {
      stage.hidden = false;
      var canvas = stage.querySelector('canvas');
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(38, 420 / 260, 0.1, 100);
      camera.position.set(0, 0.4, 6.2);
      scene.add(new THREE.AmbientLight(0xfff2dd, 1.1));
      var key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
      var rim = new THREE.DirectionalLight(0xc96f3b, 1.4); rim.position.set(-4, -2, -3); scene.add(rim);
      /* Grain stylisé : ellipsoïde aplati + sillon (torus fin en creux visuel). */
      var grain = new THREE.Group();
      var body = new THREE.Mesh(
        new THREE.SphereGeometry(1.35, 48, 32),
        new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.55, metalness: 0.05 }));
      body.scale.set(1, 1.35, 0.72);
      grain.add(body);
      var groove = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.05, 12, 64),
        new THREE.MeshStandardMaterial({ color: 0x3d2110, roughness: 0.8 }));
      groove.scale.set(0.28, 1.45, 0.4); groove.position.z = 0.88;
      grain.add(groove);
      grain.rotation.z = 0.35;
      scene.add(grain);
      var resize = function () {
        var w = stage.clientWidth || 420;
        renderer.setSize(w, 260, false);
        camera.aspect = w / 260; camera.updateProjectionMatrix();
      };
      resize(); window.addEventListener('resize', resize);
      var t0 = performance.now();
      var loop = function (t) {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden) return;
        var s = (t - t0) / 1000;
        grain.rotation.y = Math.sin(s * 0.45) * 0.65;
        grain.position.y = Math.sin(s * 0.9) * 0.08;
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(loop);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
      }
      btn.hidden = true;
      var close = stage.querySelector('[data-cb-3d-close]');
      if (close) close.addEventListener('click', function () {
        cancelAnimationFrame(raf);
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
        renderer.dispose();
        stage.hidden = true;
        btn.hidden = false; btn.disabled = false;
        btn.textContent = 'Voir le grain en 3D';
        started = false;
        btn.focus();
      });
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = 'Grain 3D indisponible sur cet appareil';
      started = false;
    });
  });
})();
