'use strict';
(() => {
  const root=document.getElementById('atlas-territorial'); if(!root)return;
  const get=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
  const data=JSON.parse(document.getElementById('at-data').textContent);
  const figure=get('.at-figure'), svg=get('.at-map'), caption=get('#at-caption'), details=get('#at-details'), group=get('#at-group'), commune=get('#at-commune'), selection=get('.at-controls'), symbols=get('.at-program-symbols');
  const paths=all('.at-commune'), rows=new Map(data.communes.map(c=>[c.id,c]));
  const links={poles:'https://sgg.gouv.bj/cm/2026-10-07/', appointments:'https://sgg.gouv.bj/cm/2026-12-02/', pag:'https://sgg.gouv.bj/cm/2026-11-04/'};
  const full='0 0 500 603'; let mode='admin', region='', selected='';
  function el(tag, text){const n=document.createElement(tag);if(text)n.textContent=text;return n;}
  function show(tag,title,text,refs=[]){
    const k=el('p',tag);k.className='at-label';const h=el('h4',title);details.replaceChildren(k,h,el('p',text));
    if(refs.length){const p=el('p');refs.forEach(([href,label],i)=>{const a=el('a',label);a.href=href;if(i)p.append(document.createTextNode(' · '));p.append(a);});details.append(p);}
  }
  const scopes={territoire:'Démarche et technologie',social:'Bien-être social',economie:'Économie',institutions:'Cohésion et institutions'};
  function zoom(b){if(!b){svg.setAttribute('viewBox',full);return;}const [x,y,w,h]=b;const side=Math.max(w,h,38)*1.24;svg.setAttribute('viewBox',`${x+w/2-side/2} ${y+h/2-side/2} ${side} ${side}`);}
  function filterOptions(){
    const choices=Object.entries(mode==='poles'?data.poles:data.departments);
    const first=el('option','Tout le Bénin');first.value='';group.replaceChildren(first,...choices.map(([id,v])=>{const o=el('option',mode==='poles'?`${v.name} · ${v.count} communes`:id);o.value=id;return o;}));group.value=region;
    get('label[for="at-group"]').textContent=mode==='poles'?'Aller à un pôle':'Aller à un département';
    const op=el('option','Choisir une commune');op.value='';commune.replaceChildren(op,...data.communes.filter(c=>!region||c[mode==='poles'?'pole':'dept']===region).sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(c=>{const o=el('option',c.name);o.value=c.id;return o;}));commune.value=selected;
  }
  function update(){
    const isPole=mode==='poles';
    paths.forEach(p=>{const c=rows.get(p.dataset.commune);p.style.setProperty('--cell',isPole?data.poles[c.pole].swatch:data.departments[c.dept].swatch);p.classList.toggle('is-outside',!!region&&c[isPole?'pole':'dept']!==region);p.classList.toggle('is-selected',selected===c.id);});
    all('[data-dep]').forEach(p=>p.setAttribute('aria-pressed',String(p.dataset.dep===region)));
    all('[data-pick-pole]').forEach(p=>p.setAttribute('aria-pressed',String(p.dataset.pickPole===region)));
    filterOptions();zoom(region?(isPole?data.poles[region]?.bounds:data.departments[region]?.bounds):null);
  }
  function pickRegion(id){
    selected='';region=id;update();
    if(!id){defaultDetail();return;}
    const list=data.communes.filter(c=>c[mode==='poles'?'pole':'dept']===id);
    if(mode==='poles'){const x=data.poles[id];show('DÉCISION · 7 OCTOBRE 2026',x.name,`${x.count} communes. Délégué général nommé le 2 décembre 2026 : ${x.lead}. Communes : ${list.map(c=>c.name).sort((a,b)=>a.localeCompare(b,'fr')).join(', ')}.`,[[links.poles,'Composition officielle'],[links.appointments,'Nominations']]);}
    else show('LIMITE ADMINISTRATIVE',id,`${list.length} commune${list.length>1?'s':''}. Choisissez une commune dans le menu ou sur la carte pour voir son pôle.`,[['https://sgg.gouv.bj/doc/loi-2021-14/download','Code de l’administration territoriale']]);
  }
  function pickCommune(id){
    const c=rows.get(id);selected=c?.id||'';if(!c){update();if(region)pickRegion(region);else defaultDetail();return;}
    if(region&&c[mode==='poles'?'pole':'dept']!==region)region='';update(); const pole=data.poles[c.pole];
    show('COMMUNE',c.name,`${c.dept} (département) · ${pole.name} (pôle de développement).${c.council===c.name?'':` Nom dans le compte rendu du 7 octobre : ${c.council}.`}`,[[links.poles,'Liste officielle des rattachements']]);
  }
  function pickTheme(id){
    const o=data.themes[id];if(!o)return;
    all('[data-national]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.national===id)));
    get('#at-national-code').textContent = 'BÉNIN · '+id;
    caption.textContent = `${id} · ${o.title}. Trame nationale : aucun emplacement de chantier. Voir le détail et la source ci-dessous.`;
    show('PROPOSITION · PORTÉE NATIONALE',`${id} · ${o.title}`,`${scopes[o.group]}. ${o.note}`,[[`https://wadagni.bj/projet/programme/${o.id}`,'Fiche de campagne']]);
  }
  function pickStatus(id){
    all('[data-status]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.status===id)));
    if(id==='national'){show('PLAN ADOPTÉ · MISE EN PLACE', 'PAG et nominations', 'Le programme gouvernemental a été adopté le 4 novembre 2026. Les six délégués généraux ont été nommés le 2 décembre. Le vote du budget 2027 ne vaut pas preuve de dépenses ou de travaux achevés.',[[links.pag,'PAG : décision du 4 novembre'],[links.appointments,'Nominations du 2 décembre']]);return;}
    const p=data.projects[id];if(p)show('DÉCISION · REPÈRE COMMUNAL',`${id} · ${p[0]}`,p[1],[[links.poles,'Conseil du 7 octobre']]);
  }
  function defaultDetail(){
    if(mode==='program'){pickTheme('01');return;}
    if(mode==='status'){pickStatus('national');return;}
    show(mode==='poles'?'6 PÔLES DE DÉVELOPPEMENT':'REPÈRES ADMINISTRATIFS',mode==='poles'?'Choisir un pôle':'Explorer la carte',mode==='poles'?'Les 77 communes sont regroupées selon la décision d’octobre. Le contour en pointillés ne crée pas une frontière administrative.':'Choisissez un département ou une commune. Les limites sont généralisées; les données cartographiques datent de 2023.');
  }
  function setMode(m){
    mode=m;region='';selected='';figure.dataset.layer=m;
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));
    all('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==m);symbols.hidden=m!=='program';selection.hidden=!['poles','admin'].includes(m);
    caption.textContent={admin:'Fond de carte de 2023. Contour marqué : département ; trait fin : commune.',poles:'Contours pointillés : regroupements de communes décidés le 7 octobre 2026. Ce ne sont pas de nouvelles frontières administratives.',program:'Trame sur tout le territoire : portée nationale. Les 25 numéros ne désignent pas des lieux.',status:'Repères dans les communes citées par le Conseil : illustrations de décisions, pas coordonnées ni état actuel des travaux.'}[m];
    update();defaultDetail();
  }
  get('.at-tabs').hidden=false;get('#at-department-legend').hidden=false;
  all('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
  all('[data-dep]').forEach(b=>b.addEventListener('click',()=>pickRegion(b.dataset.dep)));
  all('[data-pick-pole]').forEach(b=>b.addEventListener('click',()=>pickRegion(b.dataset.pickPole)));
  all('[data-national]').forEach(b=>b.addEventListener('click',()=>pickTheme(b.dataset.national)));
  all('[data-status]').forEach(b=>b.addEventListener('click',()=>pickStatus(b.dataset.status)));
  group.addEventListener('change',()=>pickRegion(group.value));commune.addEventListener('change',()=>pickCommune(commune.value));get('#at-reset').addEventListener('click',()=>pickRegion(''));
  svg.addEventListener('click',e=>{const c=e.target.closest('[data-commune]'), p=e.target.closest('[data-site]');if(p&&mode==='status')pickStatus(p.dataset.site);else if(c&&['admin','poles'].includes(mode))pickCommune(c.dataset.commune);});
  setMode('admin');
})();
