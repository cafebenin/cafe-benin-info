/* Café Bénin — pied de page sur petit écran : les quatre groupes se replient.
   Le contenu et les liens restent tous présents, un tap les ouvre. */
(function () {
  var mq = window.matchMedia('(max-width: 900px)');
  function sync() {
    var groups = document.querySelectorAll('#site-footer .cb-footer-group');
    for (var i = 0; i < groups.length; i++) {
      if (mq.matches) { groups[i].removeAttribute('open'); }
      else { groups[i].setAttribute('open', ''); }
    }
  }
  sync();
  if (mq.addEventListener) { mq.addEventListener('change', sync); }
  else if (mq.addListener) { mq.addListener(sync); }
})();
