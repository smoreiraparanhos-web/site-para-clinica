/* Vídeo de abertura: toca sozinho, devagar, e recomeça com uma fusão suave */
(() => {
  const video = document.querySelector('[data-video]');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const vertical = matchMedia('(max-width: 720px)').matches;
  let parado = false, naTela = true, espera = null;

  const tocar = () => {
    if (parado || !naTela || calmo.matches || !video.src) return;
    video.playbackRate = 0.6;
    video.play().then(() => video.classList.add('is-visivel')).catch(() => {});
  };

  function carregar() {
    if (video.src || calmo.matches || navigator.connection?.saveData) return;
    // o iPhone só toca sozinho com o vídeo mudo, em linha e pedindo o play direto
    video.muted = true;
    video.preload = 'auto';
    video.src = `assets/video/abertura${vertical ? '-vertical' : ''}.mp4`;
    video.load();
    tocar();
  }
  video.addEventListener('canplay', () => { if (video.paused && !video.ended) tocar(); });
  // modo de pouca energia bloqueia o início automático: tenta de novo no primeiro toque
  addEventListener('touchstart', () => { if (video.paused && !video.ended) tocar(); }, { once: true, passive: true });

  video.addEventListener('ended', () => {
    espera = setTimeout(() => {
      video.classList.remove('is-visivel');
      espera = setTimeout(() => { espera = null; video.currentTime = 0; tocar(); }, 1600);
    }, 2500);
  });

  new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (!naTela) video.pause();
    else if (!video.ended) tocar();
  }).observe(video.parentElement);

  document.addEventListener('animacoes', e => {
    parado = e.detail.parado;
    if (parado) video.pause();
    else if (video.ended && !espera) { video.currentTime = 0; tocar(); }
    else if (!video.ended) tocar();
  });

  calmo.addEventListener('change', () => { if (calmo.matches) video.pause(); else { carregar(); tocar(); } });
  carregar();
})();
