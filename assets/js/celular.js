/* Comportamentos do celular. Sem JavaScript, todo o conteúdo continua aberto e legível. */
(() => {
  const celular = matchMedia('(max-width: 720px)');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;

  /* entrada com cortinas: uma vez por visita, um toque pula */
  const intro = document.querySelector('.intro');
  if (!celular.matches || calmo.matches || raiz.classList.contains('sem-intro')) intro.remove();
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

  /* cada recurso se monta no celular e se desfaz se a tela ficar larga */
  const desfazer = [];

  /* para quem: cada fase vira uma faixa que abre ao toque */
  function faixas() {
    document.querySelectorAll('.idade').forEach((faixa, n) => {
      const titulo = faixa.querySelector('h3');
      const textos = [...faixa.querySelectorAll(':scope > p')];
      const nome = titulo.textContent;
      const painel = document.createElement('div');
      painel.className = 'idade__painel';
      painel.id = `fase-${n + 1}`;
      painel.hidden = true;
      painel.append(...textos);
      faixa.append(painel);
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.textContent = nome;
      botao.setAttribute('aria-expanded', 'false');
      botao.setAttribute('aria-controls', painel.id);
      botao.addEventListener('click', () => {
        painel.hidden = !painel.hidden;
        botao.setAttribute('aria-expanded', !painel.hidden);
      });
      titulo.replaceChildren(botao);
      desfazer.push(() => { titulo.textContent = nome; faixa.append(...textos); painel.remove(); });
    });
  }

  /* serviços começam fechados */
  function servicos() {
    const abertos = [...document.querySelectorAll('.servico[open]')];
    abertos.forEach(d => { d.open = false; });
    desfazer.push(() => abertos.forEach(d => { d.open = true; }));
  }

  /* dúvidas: mostra as principais; as outras aparecem pelo botão */
  function duvidas() {
    const extras = [...document.querySelectorAll('.perguntas [data-extra]')];
    extras.forEach(d => d.classList.add('duvida--oculta'));
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'btn mais-duvidas';
    botao.textContent = 'Ver todas as dúvidas';
    botao.addEventListener('click', () => {
      extras.forEach(d => d.classList.remove('duvida--oculta'));
      botao.remove();
      extras[0].querySelector('summary').focus();
    });
    extras[0].parentElement.append(botao);
    desfazer.push(() => { extras.forEach(d => d.classList.remove('duvida--oculta')); botao.remove(); });
  }

  /* a borboleta avança pela linha conforme a rolagem */
  function trilha() {
    const principal = document.getElementById('conteudo');
    const inicio = document.getElementById('sobre');
    const fim = document.getElementById('contato');
    const linha = document.createElement('div');
    linha.className = 'trilha';
    linha.setAttribute('aria-hidden', 'true');
    linha.innerHTML = '<i></i><b></b><svg viewBox="68 42 40 46"><g class="asas">' +
      '<path fill="#cfa2d1" stroke="currentColor" stroke-width="1.6" d="M79.5 45.5C73 52 70.5 59 71 66C71.5 73 75 78 80 84C83 80 85 74 87.5 71.5L88 62C87 55 84 49 79.5 45.5Z"/>' +
      '<path fill="#a9d4e6" stroke="currentColor" stroke-width="1.6" d="M87.5 71C93 68 100 71 105.5 76.5C101 82 96 84 92 83C88 82 84 80 82.5 79C84 76 85.5 72.5 87.5 71Z"/></g></svg>';
    principal.append(linha);
    const barra = linha.querySelector('b');
    const borboleta = linha.querySelector('svg');
    let topo = 0, altura = 0, pedido = false, parada = document.body.classList.contains('parado');

    function mover() {
      pedido = false;
      if (parada || calmo.matches || !altura) return;
      const andado = Math.min(altura, Math.max(0, scrollY + innerHeight * 0.45 - topo));
      barra.style.transform = `scaleY(${(andado / altura).toFixed(4)})`;
      borboleta.style.transform = `translateY(${Math.min(altura - 30, andado).toFixed(1)}px)`;
    }
    function medir() {
      linha.style.top = `${inicio.offsetTop + 24}px`;
      altura = fim.offsetTop - inicio.offsetTop - 24;
      linha.style.height = `${altura}px`;
      topo = linha.getBoundingClientRect().top + scrollY;
      mover();
    }
    const aoRolar = () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } };
    const aoPausar = e => { parada = e.detail.parado; mover(); };
    const tamanho = new ResizeObserver(medir);
    tamanho.observe(principal);
    addEventListener('scroll', aoRolar, { passive: true });
    document.addEventListener('animacoes', aoPausar);
    desfazer.push(() => {
      tamanho.disconnect();
      removeEventListener('scroll', aoRolar);
      document.removeEventListener('animacoes', aoPausar);
      linha.remove();
    });
  }

  function aplicar() {
    desfazer.splice(0).forEach(f => f());
    if (celular.matches) [faixas, servicos, duvidas, trilha].forEach(f => f());
  }
  celular.addEventListener('change', aplicar);
  aplicar();
})();
