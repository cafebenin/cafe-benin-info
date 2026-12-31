'use strict';
for (const list of document.querySelectorAll('[data-cb-guide-key]')) {
  const boxes = [...list.querySelectorAll('[data-cb-guide-item]')];
  const key = 'cb-guide-checklist-v1:' + list.dataset.cbGuideKey;
  const panel = document.createElement('div');
  panel.className = 'cb-guide-progress';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const notice = document.createElement('p');
  const save = document.createElement('button');
  const clear = document.createElement('button');
  save.type = clear.type = 'button';
  save.textContent = 'Mémoriser sur cet appareil';
  clear.textContent = 'Effacer la liste et oublier';
  panel.append(status, notice, save, clear);
  list.insertBefore(panel, list.querySelector('ul'));
  let active = false;
  const refresh = message => {
    status.textContent = `${boxes.filter(x => x.checked).length} sur ${boxes.length} points vérifiés`;
    notice.textContent = message || (active ? 'Mémorisation activée sur ce navigateur.' : 'Mémorisation désactivée.');
    save.hidden = active;
    clear.hidden = !active && !boxes.some(x => x.checked);
  };
  try {
    const raw = localStorage.getItem(key);
    const data = raw !== null && JSON.parse(raw);
    if (Array.isArray(data)) {
      active = true;
      boxes.forEach(box => { box.checked = data.includes(box.dataset.cbGuideItem); });
    }
  } catch (_) {}
  const persist = () => {
    try {
      localStorage.setItem(key, JSON.stringify(boxes.filter(x => x.checked).map(x => x.dataset.cbGuideItem)));
      refresh();
    } catch (_) {
      active = false;
      refresh('Impossible d’enregistrer les modifications dans ce navigateur.');
    }
  };
  list.addEventListener('change', e => {
    if (!boxes.includes(e.target)) return;
    if (active) persist(); else refresh();
  });
  save.addEventListener('click', () => {
    active = true; persist(); if (active) clear.focus();
  });
  clear.addEventListener('click', () => {
    try { localStorage.removeItem(key); }
    catch (_) { refresh('Impossible d’effacer la mémorisation dans ce navigateur.'); return; }
    boxes.forEach(box => { box.checked = false; });
    active = false; refresh(); save.focus();
  });
  refresh();
}
