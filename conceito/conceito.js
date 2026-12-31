/* Palavras que respiram. A rolagem conduz a cena; o relógio conduz a respiração. */
(() => {
  const raiz = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // fica a versão em sequência
  raiz.classList.add('mov');

  const cena = document.querySelector('[data-cena]');
  const titulo = document.querySelector('.titulo');
  const gritos = [...document.querySelectorAll('[data-grito]')];
  const asas = document.querySelector('.asas');
  const leitura = document.querySelector('[data-leitura]');
  const limitar = v => Math.min(1, Math.max(0, v));
  const suave = (p, a, b) => { const t = limitar((p - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* em telas largas a frase ocupa três linhas, para encher a largura */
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
  const letras = [];
  titulo.querySelectorAll('.linha').forEach(linha => {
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

  /* as palavras acendem uma a uma, como uma luz de leitura */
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
  dividir(leitura.querySelector('[data-acende]'));

  /* tipografia do tamanho da tela: mede no peso máximo para nada estourar na respiração */
  function ajustar() {
    const largura = document.documentElement.clientWidth - 2 * parseFloat(getComputedStyle(titulo).paddingLeft);
    const blocos = [titulo, ...gritos];
    blocos.forEach(bloco => {
      const linhas = [...bloco.children];
      bloco.style.setProperty('--peso', 650);
      linhas.forEach(l => l.style.setProperty('--tam', '100px'));
      const medidas = linhas.map(l => {
        const faixa = document.createRange();
        faixa.selectNodeContents(l);
        return faixa.getBoundingClientRect().width;
      });
      const altura = (innerHeight - 150) / (linhas.length * .98);
      const unico = Math.min(...medidas.map(m => largura / m * 100), altura);
      linhas.forEach(l => l.style.setProperty('--tam', `${unico.toFixed(1)}px`));
    });
  }

  let alvo = 0, atual = 0, antes = 0, parado = false, relogio = 0;
  const progresso = () => limitar(-cena.getBoundingClientRect().top / (cena.offsetHeight - innerHeight));

  function quadro(agora) {
    const dt = Math.min(80, agora - (antes || agora));
    antes = agora;
    if (!parado) relogio += dt;
    atual += (alvo - atual) * (1 - Math.pow(.86, dt / 16.7));

    // respiração: 4 s engrossando, 6 s afinando
    const t = relogio % 10000;
    const ar = t < 4000 ? (1 - Math.cos(Math.PI * t / 4000)) / 2 : (1 + Math.cos(Math.PI * (t - 4000) / 6000)) / 2;

    if (cena.getBoundingClientRect().bottom > 0) {
      const soltar = limitar((atual - .06) / .22);
      titulo.style.setProperty('--peso', Math.round(180 + 470 * ar * (1 - soltar)));
      letras.forEach(l => {
        const k = suave(soltar, l.atraso, l.atraso + .55);
        l.s.style.transform = k ? `translate(${(l.x * k).toFixed(1)}px,${(l.y * k).toFixed(1)}px) rotate(${(l.r * k).toFixed(1)}deg)` : '';
        l.s.style.opacity = (1 - k).toFixed(3);
      });
      gritos.forEach((g, n) => {
        const a = .27 + n * .18, b = a + .2;
        const p = limitar((atual - a) / (b - a));
        g.style.opacity = (suave(atual, a, a + .05) * (1 - suave(atual, b - .05, b))).toFixed(3);
        g.style.transform = `scale(${(.82 + .3 * p).toFixed(3)})`;
        g.style.setProperty('--peso', Math.round(160 + 480 * Math.sin(Math.PI * p)));
      });
      // a borboleta abre as asas até cobrir a tela e entrega a próxima seção
      const voo = suave(atual, .8, 1);
      asas.style.opacity = suave(atual, .79, .83).toFixed(3);
      asas.style.transform = `scale(${(1 + voo * voo * Math.hypot(innerWidth, innerHeight) / 22).toFixed(2)})`;
      asas.style.setProperty('--abre', (.2 + .8 * suave(atual, .8, .9)).toFixed(3));
    }

    const caixa = leitura.querySelector('[data-acende]').getBoundingClientRect();
    const lido = limitar((innerHeight * .82 - caixa.top) / (caixa.height + innerHeight * .22));
    palavras.forEach((p, n) => p.classList.toggle('lida', n / palavras.length < lido));
    requestAnimationFrame(quadro);
  }

  document.querySelector('.pausa').addEventListener('click', e => {
    parado = raiz.classList.toggle('parado');
    e.currentTarget.setAttribute('aria-pressed', parado);
    e.currentTarget.textContent = parado ? 'Retomar' : 'Pausar';
  });
  addEventListener('scroll', () => { alvo = progresso(); }, { passive: true });
  addEventListener('resize', ajustar);
  document.fonts.load('600 100px Fraunces').then(() => document.fonts.load('italic 600 100px Fraunces')).then(() => {
    ajustar();
    alvo = atual = progresso();
    requestAnimationFrame(quadro);
  });
})();
