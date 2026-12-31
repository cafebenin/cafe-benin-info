/* Mouvement Café Bénin — apparition au défilement, en-tête compact, ouverture fluide */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  function scrolled(){
    if (window.scrollY > 40) root.classList.add('cb-scrolled');
    else root.classList.remove('cb-scrolled');
  }
  scrolled(); window.addEventListener('scroll', scrolled, {passive:true});

  if (reduce) return;

  var targets = document.querySelectorAll('.band > .container > *, main > .container > section, .pm-door, .tile, .da-section, .da-carte-zone > *, article.card, .grid > *');
  var i = 0;
  Array.prototype.forEach.call(targets, function(el){
    if (el.closest('.hero')) return;
    if (el.classList.contains('cb-fold')) return;
    el.classList.add('cb-rv');
    el.classList.add('cb-rv-d' + (i % 3)); i++;
  });

  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting){ e.target.classList.add('cb-in'); io.unobserve(e.target); }
      });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.08});
    Array.prototype.forEach.call(document.querySelectorAll('.cb-rv'), function(el){ io.observe(el); });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll('.cb-rv'), function(el){ el.classList.add('cb-in'); });
  }

  /* ouverture fluide des blocs repliables */
  Array.prototype.forEach.call(document.querySelectorAll('details.cb-fold'), function(d){
    var s = d.querySelector('summary'); if (!s) return;
    s.addEventListener('click', function(ev){
      if (reduce) return;
      ev.preventDefault();
      var body = Array.prototype.slice.call(d.children).filter(function(c){ return c.tagName !== 'SUMMARY'; });
      if (d.open){
        var h = 0; body.forEach(function(b){ h += b.offsetHeight; });
        d.style.overflow = 'hidden';
        var a = d.animate([{height: d.offsetHeight + 'px'}, {height: (d.offsetHeight - h) + 'px'}], {duration:220, easing:'ease'});
        a.onfinish = function(){ d.open = false; d.style.overflow = ''; };
      } else {
        d.open = true;
        var h2 = 0; body.forEach(function(b){ h2 += b.offsetHeight; });
        var a2 = d.animate([{height:'0px'},{height: h2 + 'px'}], {duration:260, easing:'cubic-bezier(.22,.61,.36,1)'});
        d.style.overflow = 'hidden';
        a2.onfinish = function(){ d.style.overflow = ''; };
      }
    });
  });

  /* parallaxe très douce du visuel d'accueil */
  var hero = document.querySelector('.hero');
  if (hero){
    var ticking = false;
    window.addEventListener('scroll', function(){
      if (ticking) return; ticking = true;
      requestAnimationFrame(function(){
        var y = Math.min(window.scrollY, 600) * 0.06;
        hero.style.setProperty('--cb-par', y.toFixed(1) + 'px');
        ticking = false;
      });
    }, {passive:true});
  }
})();

/* Repère de section dans la barre collante */
(function(){
  var bar=document.querySelector('.cb-subnav'); if(!bar) return;
  var links=[].slice.call(bar.querySelectorAll('a'));
  var targets=links.map(function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if(!targets.length || !('IntersectionObserver' in window)) return;
  var set=function(id){ links.forEach(function(a){ a.setAttribute('aria-current', a.getAttribute('href')==='#'+id ? 'true':'false'); }); };
  var io=new IntersectionObserver(function(entries){
    var vis=entries.filter(function(e){return e.isIntersecting;}).sort(function(a,b){return a.boundingClientRect.top-b.boundingClientRect.top;});
    if(vis.length) set(vis[0].target.id);
  },{rootMargin:'-80px 0px -60% 0px', threshold:0});
  targets.forEach(function(t){ io.observe(t); });
})();
