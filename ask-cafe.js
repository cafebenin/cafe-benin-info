(() => {
  'use strict';
  // Question sans réponse : contact par e-mail, sans formulaire tiers.
  const log = document.getElementById('bot-log');
  if (!log) return;
  const MISS = 'Ce sujet n’est pas encore couvert';
  const mk = (tag, attrs = {}, text) => { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (text) e.textContent = text; return e; };

  function offer(bubble) {
    if (bubble.dataset.askOffered) return;
    bubble.dataset.askOffered = '1';
    const wrap = mk('div', { class: 'ask-cafe' });
    const contact = mk('a', { class: 'btn', href: 'mailto:kevingiscard93@outlook.com?subject=Question%20Caf%C3%A9%20B%C3%A9nin' }, 'Écrire à l’équipe Café Bénin');
    wrap.append(mk('p', { class: 'muted small' }, 'Le formulaire est suspendu. Le lien ouvre votre messagerie ; rien n’est envoyé tant que vous n’envoyez pas votre e-mail.'), contact);
    bubble.append(wrap);

  }
  new MutationObserver(() => { log.querySelectorAll('.chat.assistant').forEach(b => { if ((b.textContent || '').includes(MISS)) offer(b); }); }).observe(log, { childList: true, subtree: true, characterData: true });
})();
