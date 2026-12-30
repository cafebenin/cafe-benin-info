"use strict";
/* Café Bénin — L'Atlas qui écoute
   Transcription locale TinyASR (Apache 2.0) en WebAssembly, chargée
   paresseusement au clic depuis les sources officielles, modèle mis en
   cache dans le navigateur. Aucun audio envoyé. Recherche locale. */
(() => {
  const $ = s => document.querySelector(s);
  const q = $('#question'), results = $('#results'), sugg = $('#suggestions');
  const mic = $('#mic'), stop = $('#stop'), status = $('#mic-status');
  const canvas = $('#sillon'), ctx = canvas.getContext('2d');
  const lexicon = ['Robusta','Arabica','Couffo','Glazoué','torréfaction','fermentation','mouture','extraction','dégustation','Cotonou','Porto-Novo','Parakou','Abomey','Natitingou','Djougou','Kandi','Lokossa','Ouidah','Bohicon','Savè','Dassa-Zoumè','variétés','communes','terroir','caféier','cerise','parche','voie humide','voie sèche'];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 2);

  /* ---------- Recherche locale dans l'encyclopédie ---------- */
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
  $('#clear').addEventListener('click', () => { q.value=''; committed=''; partial=''; results.innerHTML='<p>Les pages les plus proches de votre question apparaîtront ici.</p>'; suggestions(); q.focus(); });
  q.addEventListener('input', suggestions);
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) search(); });
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; search(); }));

  /* ---------- Ligne grain-sillon ---------- */
  function draw(level) {
    const w = canvas.width, h = canvas.height; ctx.clearRect(0,0,w,h);
    ctx.strokeStyle = '#8e2f32'; ctx.lineWidth = 4; ctx.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = h/2 + Math.sin(x/55) * (8 + level*42) * Math.sin(x/190); x ? ctx.lineTo(x,y) : ctx.moveTo(x,y); }
    ctx.stroke();
  }
  draw(0);

  /* ---------- TinyASR local (même patron que KAKÈLAB) ---------- */
  const WASM_BASE = "https://dkaraush.github.io/tinyasr/web/";
  const HF = "https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/";
  const CACHE = "cafe-benin-voix-tinyasr-v1";

  async function cachedFetch(url, label) {
    let cache = null;
    try { cache = await caches.open(CACHE); const hit = await cache.match(url); if (hit) return hit.arrayBuffer(); } catch (e) { /* cache indisponible */ }
    const r = await fetch(url);
    if (!r.ok) throw new Error(label + " : téléchargement impossible (" + r.status + ")");
    const total = +r.headers.get("content-length") || 0;
    const rd = r.body.getReader(); const parts = []; let got = 0;
    $('#dl').hidden = false;
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      parts.push(value); got += value.length;
      if (total) { $('#dlbar').value = Math.round(100 * got / total); $('#dltext').textContent = label + " : " + (got / 1e6).toFixed(1) + " / " + (total / 1e6).toFixed(1) + " Mo"; }
    }
    const buf = await new Blob(parts).arrayBuffer();
    if (cache) { try { await cache.put(url, new Response(buf.slice(0))); } catch (e) { /* quota */ } }
    return buf;
  }
  async function gunzip(buf) {
    const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
    if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  async function pickWasm() {
    try {
      const b = await cachedFetch(WASM_BASE + "tinyasr-relaxed.wasm", "Moteur TinyASR");
      if (WebAssembly.validate(b)) return b;
    } catch (e) { /* repli ci-dessous */ }
    return cachedFetch(WASM_BASE + "tinyasr.wasm", "Moteur TinyASR");
  }

  const workerSrc = `
let x=null, MEM=null, M=0, S=0;
const mem=()=>new Uint8Array(MEM.buffer);
function str(p){if(!p)return null;const m=mem();let e=p;while(m[e])e++;return new TextDecoder().decode(m.slice(p,e));}
function put(b){const p=x.tinyasr_alloc(b.length);mem().set(b,p);return[p,b.length];}
function withPcm(a,f){const p=x.tinyasr_alloc(a.length*4);new Float32Array(MEM.buffer,p,a.length).set(a);try{return f(p);}finally{x.tinyasr_dealloc(p,a.length*4);}}
onmessage=async(ev)=>{
  const m=ev.data;
  try{
    if(m.type==="init"){
      const ex=new WebAssembly.Instance(new WebAssembly.Module(m.wasm),{env:{now:()=>performance.now()/1000}}).exports;
      x=ex; MEM=ex.memory;
      const a=put(new Uint8Array(m.model)), v=put(new Uint8Array(m.vad)), err=x.tinyasr_alloc(256);
      M=x.tinyasr_load(a[0],a[1],v[0],v[1],err,256);
      const e=str(err); x.tinyasr_dealloc(err,256);
      if(!M) throw new Error(e||"modèle illisible");
      if(m.para){const pb=put(new Uint8Array(m.para)),pe=x.tinyasr_alloc(256);x.tinyasr_set_para(M,pb[0],pb[1],pe,256);x.tinyasr_dealloc(pe,256);}
      postMessage({type:"ready"});
    }else if(m.type==="start"){
      const l=put(new TextEncoder().encode("fr\\0")), err=x.tinyasr_alloc(512); mem()[err]=0;
      S=x.tinyasr_session_new(M,l[0],x.tinyasr_clock(),1,0,err,512);
      const e=str(err); x.tinyasr_dealloc(err,512);
      if(!S) throw new Error(e||"session impossible");
    }else if(m.type==="audio"){
      if(S) postMessage({type:"events",ev:JSON.parse(str(withPcm(m.x,p=>x.tinyasr_session_push(S,p,m.x.length))))});
    }else if(m.type==="stop"){
      if(S){postMessage({type:"events",ev:JSON.parse(str(x.tinyasr_session_finish(S)))});x.tinyasr_session_free(S);S=0;}
      postMessage({type:"stopped"});
    }
  }catch(err){postMessage({type:"error",text:String(err&&err.message||err)});}
};`;

  let worker = null, ready = false, recording = null, raf = 0;
  let committed = "", partial = "";
  function renderText() {
    const t = (committed + (partial ? " " + partial : "")).trim();
    if (t) { q.value = t; suggestions(); }
  }
  function onWorker(ev) {
    const m = ev.data;
    if (m.type === "ready") { ready = true; $('#dl').hidden = true; mic.disabled = false; status.textContent = "Moteur prêt. Cliquez à nouveau sur le micro pour parler."; }
    else if (m.type === "error") { status.textContent = "Erreur de transcription : " + m.text + " Vous pouvez taper au clavier."; stopMic(false); }
    else if (m.type === "events") {
      for (const e of m.ev) {
        if (e.type === "commit" || e.type === "replace") {
          const words = e.words.filter(w => w.text !== "\n" && w.text !== "\n\n").map(w => w.text).join(" ");
          if (e.type === "replace") committed = words; else committed = (committed + " " + words).trim();
          partial = "";
        } else if (e.type === "partial") {
          partial = [...(e.open || []), ...(e.tail || [])].map(w => w.text).join(" ");
        }
      }
      renderText();
    }
  }
  async function boot() {
    status.textContent = "Téléchargement du moteur et du modèle français (environ 31 Mo, une seule fois)…";
    const [wasm, model, vad, para] = await Promise.all([
      pickWasm(),
      cachedFetch(HF + "fr-de.tzf.gz", "Modèle français").then(gunzip),
      cachedFetch(HF + "silero_vad.onnx.gz", "Détection de voix").then(gunzip),
      cachedFetch(HF + "tinypar.tpar.gz", "Paragraphes").then(gunzip).catch(() => null),
    ]);
    worker = new Worker(URL.createObjectURL(new Blob([workerSrc], { type: "text/javascript" })));
    worker.onmessage = onWorker;
    const transfer = [wasm, model, vad].concat(para ? [para] : []);
    worker.postMessage({ type: "init", wasm, model, vad, para }, transfer);
  }
  async function openMic(onChunk) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const actx = new AudioContext();
    const proc = "class P extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.t=0;this.o=[]}" +
      "process(i){const c=i[0][0];if(!c)return true;let t=this.t;while(t<c.length-1){const k=Math.floor(t),f=t-k;this.o.push(c[k]+(c[k+1]-c[k])*f);t+=this.r}this.t=t-c.length;" +
      "if(this.o.length>=640){const o=Float32Array.from(this.o);this.o=[];this.port.postMessage(o,[o.buffer])}return true}}registerProcessor('p',P)";
    await actx.audioWorklet.addModule(URL.createObjectURL(new Blob([proc], { type: "text/javascript" })));
    const src = actx.createMediaStreamSource(stream), node = new AudioWorkletNode(actx, "p");
    node.port.onmessage = (ev) => onChunk(ev.data);
    src.connect(node);
    const an = actx.createAnalyser(); an.fftSize = 256; src.connect(an);
    const data = new Uint8Array(an.frequencyBinCount);
    const loop = () => { an.getByteTimeDomainData(data); let peak = 0; data.forEach(v => peak = Math.max(peak, Math.abs(v-128)/128)); draw(peak); raf = requestAnimationFrame(loop); };
    loop();
    if (actx.state === "suspended") await actx.resume();
    return { stream, ctx: actx };
  }
  async function startMic() {
    if (!ready) { mic.disabled = true; try { await boot(); } catch (e) { status.textContent = "Chargement impossible : " + e.message + " Vérifiez la connexion, ou tapez au clavier."; mic.disabled = false; } return; }
    try {
      committed = q.value.trim(); partial = "";
      worker.postMessage({ type: "start" });
      recording = await openMic((x) => worker.postMessage({ type: "audio", x }, [x.buffer]));
      mic.disabled = true; mic.setAttribute('aria-pressed','true'); stop.disabled = false;
      status.textContent = "Écoute… parlez, puis cliquez Arrêter. Aucun audio n’est envoyé.";
    } catch (e) { status.textContent = "Micro refusé ou indisponible : " + e.message + " Vous pouvez taper au clavier."; }
  }
  function stopMic(announce = true) {
    cancelAnimationFrame(raf); draw(0);
    if (recording) { recording.stream.getTracks().forEach(t => t.stop()); recording.ctx.close(); recording = null; }
    if (worker && ready) worker.postMessage({ type: "stop" });
    mic.disabled = false; mic.setAttribute('aria-pressed','false'); stop.disabled = true;
    if (announce) status.textContent = "Arrêté. Relisez et corrigez le texte, puis cliquez Chercher.";
  }
  mic.addEventListener('click', startMic);
  stop.addEventListener('click', () => stopMic(true));
})();

/* Menu mobile de la page voix : état ARIA synchronisé. */
(() => {
  const t = document.querySelector('#nav-toggle');
  const n = document.querySelector('#mobile-nav');
  if (!t || !n) return;
  t.addEventListener('click', () => {
    const open = n.classList.toggle('open');
    t.setAttribute('aria-expanded', String(open));
    n.setAttribute('aria-hidden', String(!open));
  });
})();
