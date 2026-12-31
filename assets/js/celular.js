/* Comportamentos exclusivos do celular */
(() => {
  const celular = matchMedia('(max-width: 720px)').matches;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = document.querySelector('.intro');
  if (!celular) { intro.remove(); return; }

  // entrada com cortinas (uma vez por visita; um toque pula)
  if (calmo || document.documentElement.classList.contains('sem-intro')) intro.remove();
  else {
    let aberta = false;
    const abrir = () => {
      if (aberta) return;
      aberta = true;
      intro.classList.add('abrindo');
      setTimeout(() => intro.remove(), 1400);
    };
    intro.addEventListener('click', abrir);
    setTimeout(abrir, 2100);
    try { sessionStorage.setItem('intro', '1'); } catch {}
  }

  // barra inferior depois da abertura
  const doca = document.querySelector('.doca');
  new IntersectionObserver(([e]) => doca.classList.toggle('is-visivel', !e.isIntersecting), { rootMargin: '-40% 0px 0px' })
    .observe(document.querySelector('.abertura'));

  // borboleta pousando acima dos títulos centrais
  const pousar = new IntersectionObserver(itens => itens.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('visivel'); pousar.unobserve(i.target); }
  }), { rootMargin: '0px 0px -18% 0px' });
  document.querySelectorAll('.idades h2, .equipe h2, .relatos h2, .leituras h2, .respirar h2').forEach(h => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'pouso');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<use href="#marca"/>';
    h.before(s);
    pousar.observe(s);
  });

  // fases da vida em formato de stories
  const secao = document.querySelector('.idades');
  const lista = secao.querySelector('.idades__lista');
  const cartoes = [...lista.children];
  const tempos = document.createElement('div');
  tempos.className = 'tempos';
  lista.after(tempos);
  let atual = 0, parado = false, naTela = false, tocando = false;
  const botoes = cartoes.map((c, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Mostrar ${c.querySelector('h3').textContent}`);
    b.innerHTML = '<span><i></i></span>';
    tempos.append(b);
    b.addEventListener('click', () => ir(n));
    return b;
  });
  const marcar = n => {
    atual = n;
    botoes.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    cartoes[n].classList.add('visivel');
  };
  const ir = n => {
    const c = cartoes[n];
    lista.scrollTo({ left: c.offsetLeft - (lista.clientWidth - c.offsetWidth) / 2 - lista.offsetLeft, behavior: calmo ? 'auto' : 'smooth' });
    marcar(n);
  };
  const atualizar = () => secao.classList.toggle('tocando', naTela && !parado && !tocando && !calmo);
  tempos.addEventListener('animationend', () => ir((atual + 1) % cartoes.length));
  // deslizar com o dedo também marca o cartão certo
  const deslizou = new IntersectionObserver(itens => itens.forEach(i => {
    if (i.isIntersecting && tocando) marcar(cartoes.indexOf(i.target));
  }), { root: lista, threshold: 0.7 });
  cartoes.forEach(c => deslizou.observe(c));
  lista.addEventListener('touchstart', () => { tocando = true; atualizar(); }, { passive: true });
  lista.addEventListener('touchend', () => setTimeout(() => { tocando = false; atualizar(); }, 1500), { passive: true });
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; atualizar(); }, { threshold: 0.35 }).observe(lista);
  document.addEventListener('animacoes', e => { parado = e.detail.parado; atualizar(); });
  marcar(0);
})();
