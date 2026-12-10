(() => {
  'use strict';
  // Question sans réponse : contact par e-mail, sans formulaire tiers.
  const log = document.getElementById('bot-log');
  if (!log) return;
  const MISS = 'Ce sujet n’est pas encore couvert';
  const MAX = 500;
  const mk = (tag, attrs = {}, text) => { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (text) e.textContent = text; return e; };

  function offer(bubble) {
    if (bubble.dataset.askOffered) return;
    bubble.dataset.askOffered = '1';
    const users = [...log.querySelectorAll('.chat.user p')];
    const question = (users.length ? users[users.length - 1].textContent : '').trim();
    const wrap = mk('div', { class: 'ask-cafe' });
    const contact = mk('a', { class: 'btn', href: 'mailto:kevingiscard93@outlook.com?subject=Question%20Caf%C3%A9%20B%C3%A9nin' }, 'Écrire à l’équipe Café Bénin');
    wrap.append(mk('p', { class: 'muted small' }, 'Le formulaire est suspendu. Le lien ouvre votre messagerie ; rien n’est envoyé tant que vous n’envoyez pas votre e-mail.'), contact);
    bubble.append(wrap);
    // Réponse automatique facultative (IA gratuite, bascule serveur). Aucune donnée personnelle envoyée.
    if (question.length >= 5) {
      const note = mk('p', { class: 'muted small', role: 'status' }, 'Recherche d’une réponse automatique…');
      bubble.insertBefore(note, wrap);
      fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: question.slice(0, MAX) }) })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (d && d.answer) { note.textContent = 'Réponse automatique (IA, peut contenir des erreurs, à vérifier) : ' + d.answer; note.className = 'ai-answer'; }
          else note.remove();
        }).catch(() => note.remove());
    }

  }
  new MutationObserver(() => { log.querySelectorAll('.chat.assistant').forEach(b => { if ((b.textContent || '').includes(MISS)) offer(b); }); }).observe(log, { childList: true, subtree: true, characterData: true });
})();
