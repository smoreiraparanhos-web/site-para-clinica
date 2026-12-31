/* Palavras que respiram. A rolagem conduz a abertura; o relógio conduz a respiração.
   Também dimensiona os títulos gigantes, acende as leituras e dá peso aos títulos. */
(() => {
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calmo) raiz.classList.add('mov');

  const limitar = v => Math.min(1, Math.max(0, v));
  const suave = (p, a, b) => { const t = limitar((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const cena = document.querySelector('.cena');
  const titulo = document.querySelector('.titulo');
  const gritos = [...document.querySelectorAll('.grito')];
  const asas = document.querySelector('.asas');
  const blocos = [...document.querySelectorAll('[data-linhas]')];
  const pesados = [...document.querySelectorAll('[data-peso]')];
  const letras = [];
  const leituras = [];
  let parado = false;

  if (!calmo) {
    /* em telas largas a primeira frase ocupa três linhas, para encher a largura */
    if (innerWidth / innerHeight > 1.2) {
      const [a, b, c, d, e, f] = titulo.children;
      a.textContent = 'Existe um espaço';
      b.textContent = 'onde você não precisa';
      e.textContent = 'dar conta de tudo.';
      [c, d, f].forEach(l => l.remove());
    }
    /* cada letra vira um elemento, para poder se soltar */
    let semente = 7;
    const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
    [...titulo.children].forEach(linha => {
      const texto = linha.textContent;
      linha.setAttribute('aria-hidden', 'true');
      linha.textContent = '';
      [...texto].forEach(c => {
        const s = document.createElement('span');
        s.className = 'letra';
        s.textContent = c === ' ' ? '\u00a0' : c;
        linha.append(s);
        letras.push({ s, x: (acaso() - .5) * 260, y: -(.35 + acaso()) * innerHeight, r: (acaso() - .5) * 70, atraso: acaso() * .45 });
      });
    });
    /* leituras: palavra por palavra, preservando o <em> */
    document.querySelectorAll('[data-acende]').forEach(el => {
      const palavras = [];
      const dividir = no => [...no.childNodes].forEach(f => {
        if (f.nodeType === 1) return dividir(f);
        f.replaceWith(...f.textContent.split(/(\s+)/).filter(Boolean).map(t => {
          if (/^\s+$/.test(t)) return t;
          const s = document.createElement('span');
          s.className = 'p';
          s.textContent = t;
          palavras.push(s);
          return s;
        }));
      });
      dividir(el);
      leituras.push({ el, palavras });
    });
  }

  /* um tamanho por bloco, medido no peso máximo: a largura nunca estoura ao engrossar */
  function medir(bloco, linhas) {
    bloco.style.setProperty('--peso', 650);
    linhas.forEach(l => l.style.setProperty('--tam', '100px'));
    return Math.max(...linhas.map(l => {
      const faixa = document.createRange();
      faixa.selectNodeContents(l);
      return faixa.getBoundingClientRect().width;
    }));
  }
  function ajustar() {
    const base = parseFloat(getComputedStyle(raiz).fontSize);
    const tamanhos = blocos.map(bloco => {
      const linhas = [...bloco.children];
      const medida = medir(bloco, linhas);
      const maximo = (parseFloat(getComputedStyle(bloco).getPropertyValue('--max')) || 8) * base;
      bloco.style.removeProperty('--peso');
      return Math.min(maximo, bloco.clientWidth / medida * 100);
    });
    blocos.forEach((bloco, n) => {
      const grupo = bloco.dataset.linhas;
      const tamanho = grupo ? Math.min(...tamanhos.filter((_, m) => blocos[m].dataset.linhas === grupo)) : tamanhos[n];
      [...bloco.children].forEach(l => l.style.setProperty('--tam', `${tamanho.toFixed(1)}px`));
    });
    if (calmo) return;
    const largura = raiz.clientWidth - 2 * parseFloat(getComputedStyle(titulo).paddingLeft);
    [titulo, ...gritos].forEach(bloco => {
      const linhas = [...bloco.children];
      const medida = medir(bloco, linhas);
      const tamanho = Math.min(largura / medida * 100, (innerHeight - 150) / (linhas.length * .98));
      linhas.forEach(l => l.style.setProperty('--tam', `${tamanho.toFixed(1)}px`));
    });
  }

  let atual = 0, antes = 0, relogio = 0;
  const progresso = () => limitar(-cena.getBoundingClientRect().top / (cena.offsetHeight - innerHeight));

  function quadro(agora) {
    const dt = Math.min(80, agora - (antes || agora));
    antes = agora;
    if (!parado) relogio += dt;
    atual += (progresso() - atual) * (1 - Math.pow(.86, dt / 16.7));

    if (cena.getBoundingClientRect().bottom > 0) {
      const t = relogio % 10000; // 4 s engrossando, 6 s afinando
      const ar = t < 4000 ? (1 - Math.cos(Math.PI * t / 4000)) / 2 : (1 + Math.cos(Math.PI * (t - 4000) / 6000)) / 2;
      const soltar = limitar((atual - .05) / .2);
      titulo.style.setProperty('--peso', Math.round(180 + 470 * ar * (1 - soltar)));
      letras.forEach(l => {
        const k = suave(soltar, l.atraso, l.atraso + .55);
        l.s.style.transform = k ? `translate(${(l.x * k).toFixed(1)}px,${(l.y * k).toFixed(1)}px) rotate(${(l.r * k).toFixed(1)}deg)` : '';
        l.s.style.opacity = (1 - k).toFixed(3);
      });
      gritos.forEach((g, n) => {
        const a = .21 + n * .19, b = a + .21;
        const p = limitar((atual - a) / (b - a));
        g.style.opacity = (suave(atual, a, a + .05) * (1 - suave(atual, b - .05, b))).toFixed(3);
        g.style.transform = `scale(${(.82 + .24 * p).toFixed(3)})`;
        g.style.setProperty('--peso', Math.round(160 + 480 * Math.sin(Math.PI * p)));
      });
      const voo = suave(atual, .8, 1);
      asas.style.opacity = suave(atual, .79, .83).toFixed(3);
      asas.style.transform = `scale(${(1 + voo * voo * Math.hypot(innerWidth, innerHeight) / 22).toFixed(2)})`;
      asas.style.setProperty('--abre', (.2 + .8 * suave(atual, .8, .9)).toFixed(3));
      asas.parentElement.style.setProperty('--fim', suave(atual, .9, .98).toFixed(3));
    }

    pesados.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const perto = 1 - limitar(Math.abs(r.top + r.height / 2 - innerHeight * .5) / (innerHeight * .55));
      el.style.setProperty('--peso', Math.round(170 + 470 * perto));
    });
    leituras.forEach(({ el, palavras }) => {
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight) return;
      const lido = limitar((innerHeight * .86 - r.top) / (r.height + innerHeight * .16));
      palavras.forEach((p, n) => p.classList.toggle('lida', n / palavras.length < lido));
    });
    requestAnimationFrame(quadro);
  }

  document.addEventListener('animacoes', e => { parado = e.detail.parado; });
  let largura = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== largura) { largura = innerWidth; ajustar(); } });
  Promise.all([document.fonts.load('600 100px Fraunces'), document.fonts.load('italic 600 100px Fraunces')])
    .then(() => {
      ajustar();
      if (calmo) return;
      atual = progresso();
      requestAnimationFrame(quadro);
    });
})();
