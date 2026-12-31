/* Café Bénin — vidéo phare : lecture automatique seulement si
   l'utilisateur n'a pas demandé de réduire les animations et
   n'est pas en mode économie de données. Sinon poster fixe,
   lecture manuelle via le bouton. */
(function () {
  "use strict";
  var video = document.querySelector(".cb-video-phare video");
  var toggle = document.querySelector(".cb-video-phare .cb-video-toggle");
  if (!video || !toggle) return;

  function syncToggle() {
    var playing = !video.paused && !video.ended;
    toggle.textContent = playing ? "Pause" : "Lecture";
    toggle.setAttribute(
      "aria-label",
      playing
        ? "Mettre en pause la vidéo de présentation Café Bénin"
        : "Lire la vidéo de présentation Café Bénin"
    );
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
  }

  toggle.addEventListener("click", function () {
    if (video.paused || video.ended) {
      var p = video.play();
      if (p && p.catch) p.catch(syncToggle);
    } else {
      video.pause();
    }
  });
  video.addEventListener("play", syncToggle);
  video.addEventListener("pause", syncToggle);

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  if (!reduced && !saveData) {
    video.muted = true;
    var attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(syncToggle);
  }
  syncToggle();
})();
