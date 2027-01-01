/* Cenas movidas pela rolagem e pelo toque: carta, maré, rio, pedras e estante. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = v => Math.min(1, Math.max(0, v));
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (nome, attrs) => { const e = document.createElementNS(NS, nome); Object.entries(attrs).forEach(a => e.setAttribute(...a)); return e; };

  /* título que flutua: cada letra segue a mesma onda */
  const mare = document.querySelector('.mare');
  if (!calmo) {
    mare.setAttribute('aria-label', mare.textContent.trim());
    let n = 0;
    mare.querySelectorAll('span').forEach(linha => {
      const texto = linha.textContent;
      linha.setAttribute('aria-hidden', 'true');
      linha.textContent = '';
      [...texto].forEach(c => {
        const i = document.createElement('i');
        i.textContent = c === ' ' ? '\u00a0' : c;
        i.style.setProperty('--i', n++);
        linha.append(i);
      });
    });
  }

  /* rio: passa na margem oposta à de cada texto e cruza nos intervalos */
  const margens = document.querySelector('.margens');
  const fases = [...margens.querySelectorAll('.fase')];
  // posição fixada aqui também: o desenho nunca pode empurrar a altura que ele mesmo mede
  const rio = svg('svg', { class: 'rio', 'aria-hidden': 'true', style: 'position:absolute;inset:0;width:100%;height:100%' });
  const camadas = ['leito', 'corrente', 'fio', 'fio fio--b'].map(c => svg('path', { class: c }));
  const guia = svg('g', { class: 'guia-rio' });
  guia.innerHTML = '<g class="bate"><path fill="#cfa2d1" d="M0 0C-9-22-25-44-44-36C-56-26-40-4 0 0Z"/><path fill="#a9d4e6" d="M0 3C-22 2-43 13-37 28C-27 42-8 26 0 3Z"/><path fill="#cfa2d1" d="M0 0C9-22 25-44 44-36C56-26 40-4 0 0Z"/><path fill="#a9d4e6" d="M0 3C22 2 43 13 37 28C27 42 8 26 0 3Z"/></g>';
  const tinta = svg('linearGradient', { id: 'tinta-rio', x1: 0, y1: 0, x2: 0, y2: 1 });
  tinta.innerHTML = '<stop stop-color="#dcb8df"/><stop offset=".5" stop-color="#b4b9e4"/><stop offset="1" stop-color="#9ccbe2"/>';
  rio.append(tinta, ...camadas, guia);
  margens.prepend(rio);
  let comprimento = 0;
  function tracar() {
    const L = margens.clientWidth, A = margens.clientHeight, larga = L > 760;
    const x = i => i % 2 ? L * (larga ? .26 : .1) : L * (larga ? .74 : .9);
    let d = `M${L * .5} -40`, y0 = -40, x0 = L * .5;
    fases.forEach((f, i) => {
      const topo = f.offsetTop + 10, base = f.offsetTop + f.offsetHeight - 10, xi = x(i), m = (y0 + topo) / 2;
      d += ` C${x0} ${m} ${xi} ${m} ${xi} ${topo} L${xi} ${base}`;
      x0 = xi; y0 = base;
    });
    d += ` C${x0} ${(y0 + A) / 2} ${L / 2} ${(y0 + A) / 2} ${L / 2} ${A + 60}`;
    rio.setAttribute('viewBox', `0 0 ${L} ${A}`);
    camadas.forEach(c => c.setAttribute('d', d));
    comprimento = camadas[1].getTotalLength();
    camadas[1].style.strokeDasharray = comprimento;
    if (calmo) guia.remove();
  }
  new ResizeObserver(() => { tracar(); agendar(); }).observe(margens);

  /* pedras: cada uma aparece quando a pessoa chega nela */
  const pedras = [...document.querySelectorAll('.pedra')];
  if (!calmo) {
    const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-fora'); ver.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
    pedras.forEach(p => { p.classList.add('submersa'); ver.observe(p); });
  }

  /* carta que se abre e rio que avança */
  const carta = document.querySelector('.carta');
  let pedido = false, parado = false;
  function atualizar() {
    pedido = false;
    if (calmo || parado) return;
    const c = carta.getBoundingClientRect();
    if (c.top < innerHeight && c.bottom > 0) {
      const p = limitar((innerHeight * .88 - c.top) / (innerHeight * .62));
      carta.style.setProperty('--cima', (1 - limitar(p / .6)).toFixed(3));
      carta.style.setProperty('--baixo', (1 - limitar((p - .35) / .65)).toFixed(3));
    }
    const r = margens.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0 && comprimento) {
      const alvo = innerHeight * .62 - r.top;
      // procura no traçado o ponto na altura da leitura
      let a = 0, b = comprimento;
      for (let i = 0; i < 12; i++) { const m = (a + b) / 2; camadas[1].getPointAtLength(m).y < alvo ? a = m : b = m; }
      const pt = camadas[1].getPointAtLength(a);
      camadas[1].style.strokeDashoffset = comprimento - a;
      guia.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    }
  }
  const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(atualizar); } };
  addEventListener('scroll', agendar, { passive: true });
  document.addEventListener('animacoes', e => { parado = e.detail.parado; agendar(); });

  /* estante: o livro escolhido fica de pé; os outros, empilhados */
  const estante = document.querySelector('.estante');
  const livros = [...estante.querySelectorAll('.livro')];
  const pilha = document.createElement('div');
  pilha.className = 'pilha';
  pilha.setAttribute('role', 'group');
  pilha.setAttribute('aria-label', 'Escolher outro livro');
  const lombadas = livros.map((l, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lombada';
    b.style.cssText = l.getAttribute('style');
    const t = document.createElement('strong'), a = document.createElement('span');
    t.textContent = l.dataset.curto || l.querySelector('h3').textContent;
    a.textContent = l.querySelector('.livro__autor').textContent;
    b.append(t, a);
    b.addEventListener('click', () => escolher(i, true));
    pilha.append(b);
    return b;
  });
  estante.classList.add('is-viva');
  estante.append(pilha);
  let escolhido = -1;
  function escolher(n, foco) {
    n = (n + livros.length) % livros.length;
    if (n === escolhido) return;
    escolhido = n;
    livros.forEach((l, i) => l.classList.toggle('is-atual', i === n));
    lombadas.forEach((b, i) => { b.hidden = i === n; });
    if (foco) livros[n].querySelector('h3').focus({ preventScroll: true });
  }
  escolher(0);
  let inicioX = null;
  estante.addEventListener('pointerdown', e => { inicioX = e.target.closest('.capa') ? e.clientX : null; });
  addEventListener('pointerup', e => {
    if (inicioX === null) return;
    const dx = e.clientX - inicioX;
    inicioX = null;
    if (Math.abs(dx) > 36) escolher(escolhido + (dx < 0 ? 1 : -1));
  });
  // o dedo na horizontal troca o livro; na vertical a página rola normalmente
  estante.addEventListener('dragstart', e => e.preventDefault());
})();
