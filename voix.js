(() => {
  const $ = s => document.querySelector(s);
  const q = $('#question'), results = $('#results'), sugg = $('#suggestions');
  const lexicon = ['Robusta','Arabica','Couffo','Glazoué','torréfaction','fermentation','mouture','extraction','dégustation','Cotonou','Porto-Novo','Parakou','Abomey','Natitingou','Djougou','Kandi','Lokossa','Ouidah','Bohicon','Savè','Dassa-Zoumè','variétés','communes','terroir','caféier','cerise','parche','voie humide','voie sèche'];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 2);
  let indexPromise = null;
  function loadIndex() {
    if (!indexPromise) indexPromise = new Promise((resolve, reject) => {
      if (window.SITE_CONTENT) return resolve(window.SITE_CONTENT);
      const sc = document.createElement('script');
      sc.src = 'content-index.js'; sc.onload = () => resolve(window.SITE_CONTENT || []); sc.onerror = reject;
      document.head.appendChild(sc);
    });
    return indexPromise;
  }
  async function search() {
    const terms = norm(q.value);
    if (!terms.length) { results.innerHTML = '<p>Écrivez ou dictez d’abord une question.</p>'; q.focus(); return; }
    results.innerHTML = '<p>Recherche dans l’encyclopédie…</p>';
    try {
      const pages = await loadIndex();
      const scored = pages.map(p => {
        const hay = norm(p.title + ' ' + (p.p || []).map(x => x.h + ' ' + x.t).join(' '));
        const set = new Set(hay);
        let score = 0; terms.forEach(t => { if (set.has(t)) score += 3; if (norm(p.title).includes(t)) score += 5; });
        const snippet = (p.p || []).find(x => terms.some(t => norm(x.t).includes(t)));
        return { p, score, snippet };
      }).filter(x => x.score > 0).sort((a,b) => b.score - a.score).slice(0,8);
      results.innerHTML = scored.length ? scored.map(({p,snippet}) =>
        `<article class="result"><a href="${p.url}">${p.title}</a>${snippet ? `<p>${snippet.t.slice(0,240)}…</p>` : ''}</article>`).join('')
        : '<p>Aucun résultat proche. Essayez un mot du lexique : Robusta, torréfaction, Couffo, variétés.</p>';
    } catch { results.innerHTML = '<p>La recherche locale n’a pas pu charger son index. Utilisez la recherche de l’accueil.</p>'; }
  }
  function suggestions() {
    const words = q.value.trim().split(/\s+/); const last = norm(words[words.length-1] || '')[0] || '';
    sugg.innerHTML = '';
    if (last.length < 3) return;
    lexicon.filter(w => norm(w)[0].startsWith(last) && norm(w)[0] !== last).slice(0,5).forEach(w => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sugg'; b.textContent = w;
      b.onclick = () => { words[words.length-1] = w; q.value = words.join(' ') + ' '; q.focus(); suggestions(); };
      sugg.appendChild(b);
    });
  }
  $('#search').addEventListener('click', search);
  $('#clear').addEventListener('click', () => { q.value=''; results.innerHTML='<p>Les pages les plus proches de votre question apparaîtront ici.</p>'; suggestions(); q.focus(); });
  q.addEventListener('input', suggestions);
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) search(); });
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; search(); }));

  // Micro local : niveau sonore + réécoute locale uniquement. Aucun envoi réseau.
  // Point d'intégration TinyASR : remplacer ce bloc par le worker WebAssembly officiel,
  // modèle fr-de téléchargé au clic depuis Hugging Face TelegramMessenger/TinyASR,
  // cache navigateur, transcription locale, texte injecté dans #question (modifiable).
  let stream = null, recorder = null, chunks = [], raf = 0;
  const mic = $('#mic'), stop = $('#stop'), status = $('#mic-status'), canvas = $('#sillon'), ctx = canvas.getContext('2d');
  function draw(level) {
    const w = canvas.width, h = canvas.height; ctx.clearRect(0,0,w,h);
    ctx.strokeStyle = '#8e2f32'; ctx.lineWidth = 4; ctx.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = h/2 + Math.sin(x/55) * (8 + level*42) * Math.sin(x/190); x ? ctx.lineTo(x,y) : ctx.moveTo(x,y); }
    ctx.stroke();
  }
  draw(0);
  mic.addEventListener('click', async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audio = new AudioContext(), src = audio.createMediaStreamSource(stream), an = audio.createAnalyser();
      an.fftSize = 256; src.connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      const loop = () => { an.getByteTimeDomainData(data); let peak = 0; data.forEach(v => peak = Math.max(peak, Math.abs(v-128)/128)); draw(peak); raf = requestAnimationFrame(loop); };
      loop();
      chunks = []; recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = () => { const url = URL.createObjectURL(new Blob(chunks)); const pb = $('#playback'); pb.src = url; pb.hidden = false; };
      recorder.start();
      mic.disabled = true; stop.disabled = false; mic.setAttribute('aria-pressed','true');
      status.textContent = 'Micro actif, écoute locale. Transcription automatique pas encore branchée : dictez avec votre appareil dans le champ ou écrivez.';
    } catch { status.textContent = 'Micro refusé ou indisponible. Le champ écrit reste utilisable.'; }
  });
  stop.addEventListener('click', () => {
    cancelAnimationFrame(raf); draw(0);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    if (stream) stream.getTracks().forEach(t => t.stop());
    mic.disabled = false; stop.disabled = true; mic.setAttribute('aria-pressed','false');
    status.textContent = 'Micro arrêté. Réécoute locale possible ci-dessus, rien n’a été envoyé.';
  });
})();
