'use strict';
/* P1/P2 2026-12-16 — progression locale, quiz, partage/copie. Aucun tracker, aucun envoi. */
(function () {
  var fr = document.documentElement.lang !== 'en';
  var T = fr
    ? { good: 'Bonne réponse.', bad: 'Pas encore : relisez le passage lié, puis réessayez.', copied: 'Lien copié.', copyFail: 'Copie impossible : copiez l’adresse dans la barre du navigateur.', reset: 'Progression réinitialisée.', done: function (n, t) { return n + ' jour(s) terminé(s) sur ' + t + ' — progression conservée uniquement sur cet appareil.'; }, templateCopied: 'Modèle copié.' }
    : { good: 'Correct.', bad: 'Not yet: re-read the linked passage, then try again.', copied: 'Link copied.', copyFail: 'Copy failed: copy the address from the browser bar.', reset: 'Progress reset.', done: function (n, t) { return n + ' of ' + t + ' days completed — progress is stored only on this device.'; }, templateCopied: 'Template copied.' };

  function copyText(text, status, okMsg) {
    function done() { if (status) status.textContent = okMsg; }
    function fail() { if (status) status.textContent = T.copyFail; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail);
    else fail();
  }

  document.querySelectorAll('[data-share-page]').forEach(function (box) {
    var status = box.querySelector('[data-share-status]');
    var shareBtn = box.querySelector('[data-share]');
    var copyBtn = box.querySelector('[data-copy-link]');
    if (shareBtn) shareBtn.addEventListener('click', function () {
      if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(function () {});
      else copyText(location.href, status, T.copied);
    });
    if (copyBtn) copyBtn.addEventListener('click', function () { copyText(location.href, status, T.copied); });
  });

  document.querySelectorAll('[data-copy-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.getAttribute('data-copy-target'));
      var status = document.getElementById(btn.getAttribute('aria-describedby') || '');
      if (el) copyText(el.textContent.trim(), status, T.templateCopied);
    });
  });

  var root = document.querySelector('[data-parcours]');
  if (!root) return;
  var key = root.getAttribute('data-parcours') || 'cb-parcours7-v1';
  var boxes = Array.prototype.slice.call(root.querySelectorAll('input[data-day]'));
  var bar = root.querySelector('.p1p2-progress-bar');
  var barWrap = root.querySelector('.p1p2-progress');
  var status = root.querySelector('[data-progress-status]');
  function load() { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { return {}; } }
  function save(state) { try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {} }
  function render() {
    var state = load(), n = 0;
    boxes.forEach(function (b) {
      b.checked = !!state[b.getAttribute('data-day')];
      if (b.checked) n++;
      var card = b.closest('.p1p2-day');
      if (card) { if (b.checked) card.setAttribute('done', ''); else card.removeAttribute('done'); }
    });
    var pct = boxes.length ? Math.round(n * 100 / boxes.length) : 0;
    if (bar) bar.style.width = pct + '%';
    if (barWrap) barWrap.setAttribute('aria-valuenow', String(pct));
    if (status) status.textContent = T.done(n, boxes.length);
  }
  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      var state = load();
      state[b.getAttribute('data-day')] = b.checked;
      save(state); render();
    });
  });
  var reset = root.querySelector('[data-reset-progress]');
  if (reset) reset.addEventListener('click', function () {
    try { localStorage.removeItem(key); } catch (e) {}
    render();
    if (status) status.textContent = T.reset + ' ' + status.textContent;
  });
  root.querySelectorAll('[data-quiz]').forEach(function (quiz) {
    var feedback = quiz.querySelector('.p1p2-feedback');
    quiz.querySelectorAll('input[type="radio"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (feedback) feedback.textContent = radio.hasAttribute('data-correct') ? T.good : T.bad;
      });
    });
  });
  render();
})();
