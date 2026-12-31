/* Vídeo de abertura: toca sozinho, devagar, e recomeça com uma fusão suave */
(() => {
  const video = document.querySelector('[data-video]');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const celular = matchMedia('(max-width: 720px)').matches;
  let parado = false, naTela = true, espera = null;

  const tocar = () => {
    if (parado || !naTela || calmo.matches || !video.src) return;
    video.playbackRate = 0.6;
    // se o navegador bloquear o início automático, a imagem das cortinas continua no lugar
    video.play().then(() => video.classList.add('is-visivel')).catch(() => {});
  };

  function carregar() {
    if (video.src || calmo.matches || navigator.connection?.saveData) return;
    video.src = `assets/video/abertura${celular ? '-celular' : ''}.mp4`;
    video.addEventListener('canplay', tocar, { once: true });
  }

  video.addEventListener('ended', () => {
    espera = setTimeout(() => {
      video.classList.remove('is-visivel');
      espera = setTimeout(() => { espera = null; video.currentTime = 0; tocar(); }, 1600);
    }, 2500);
  });

  // fora da tela não gasta bateria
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
