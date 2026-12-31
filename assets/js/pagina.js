/* WhatsApp, menu, tema do topo, pausa, dúvidas e linha da borboleta */
(() => {
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  // mensagem pronta no WhatsApp (cada serviço leva o próprio assunto)
  const padrao = 'Olá! Vi o site da Acolher e gostaria de saber sobre os horários de atendimento.';
  document.querySelectorAll('[data-zap]').forEach(a => {
    a.href = `https://wa.me/5551998900520?text=${encodeURIComponent(a.dataset.zap || padrao)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // menu em tela cheia
  const botao = document.querySelector('.topo__abrir');
  const rotulo = botao.querySelector('em');
  const links = [...document.querySelectorAll('.menu a')];
  const fora = [document.getElementById('conteudo'), document.querySelector('.rodape')];
  links.forEach((a, i) => a.parentElement.style.setProperty('--i', i));
  function menu(aberto) {
    raiz.classList.toggle('menu-aberto', aberto);
    botao.setAttribute('aria-expanded', aberto);
    rotulo.textContent = aberto ? 'Fechar menu' : 'Abrir menu';
    fora.forEach(el => { el.inert = aberto; });
  }
  botao.addEventListener('click', () => menu(!raiz.classList.contains('menu-aberto')));
  links.forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && raiz.classList.contains('menu-aberto')) { menu(false); botao.focus(); }
  });

  // dúvidas: mostra cinco; o botão revela as outras
  const extras = [...document.querySelectorAll('.perguntas [data-extra]')];
  extras.forEach(d => d.classList.add('duvida--oculta'));
  const mais = document.createElement('button');
  mais.type = 'button';
  mais.className = 'botao';
  mais.textContent = 'Ver todas as dúvidas';
  mais.addEventListener('click', () => {
    extras.forEach(d => d.classList.remove('duvida--oculta'));
    mais.remove();
    extras[0].querySelector('summary').focus();
  });
  extras[0].parentElement.append(mais);

  // linha com a borboleta, da apresentação até o convite
  const principal = document.getElementById('conteudo');
  const inicio = document.getElementById('sobre');
  const contato = document.getElementById('contato');
  const linha = document.createElement('div');
  linha.className = 'trilha';
  linha.setAttribute('aria-hidden', 'true');
  linha.innerHTML = '<i></i><b></b><svg viewBox="68 42 40 46"><g class="asas-t">' +
    '<path fill="#cfa2d1" stroke="currentColor" stroke-width="1.6" d="M79.5 45.5C73 52 70.5 59 71 66C71.5 73 75 78 80 84C83 80 85 74 87.5 71.5L88 62C87 55 84 49 79.5 45.5Z"/>' +
    '<path fill="#a9d4e6" stroke="currentColor" stroke-width="1.6" d="M87.5 71C93 68 100 71 105.5 76.5C101 82 96 84 92 83C88 82 84 80 82.5 79C84 76 85.5 72.5 87.5 71Z"/></g></svg>';
  principal.append(linha);
  const barra = linha.querySelector('b');
  const borboleta = linha.querySelector('svg');

  // topo, botão fixo, seção atual e borboleta acompanham a rolagem
  const topo = document.querySelector('.topo');
  const temas = [...document.querySelectorAll('[data-tema]')].filter(s => s !== topo);
  const fixo = document.querySelector('.zap-fixo');
  const cena = document.querySelector('.cena');
  const alvos = links.map(a => document.querySelector(a.hash));
  let topoLinha = 0, altura = 0, pedido = false, parado = false;

  function atualizar() {
    pedido = false;
    const sob = temas.find(s => { const r = s.getBoundingClientRect(); return r.top <= 34 && r.bottom > 34; });
    if (sob) {
      // no fim da abertura as asas cobrem a tela: o topo já fica claro
      const claro = sob === cena && raiz.classList.contains('mov') && -cena.getBoundingClientRect().top > (cena.offsetHeight - innerHeight) * .9;
      topo.dataset.tema = claro ? 'papel' : sob.dataset.tema;
    }
    fixo.classList.toggle('is-visivel', cena.getBoundingClientRect().bottom < innerHeight * .5 && contato.getBoundingClientRect().top > innerHeight);
    let atual = -1;
    alvos.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) atual = i; });
    links.forEach((a, i) => i === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (parado || calmo.matches || !altura) return;
    const andado = Math.min(altura, Math.max(0, scrollY + innerHeight * .45 - topoLinha));
    barra.style.transform = `scaleY(${(andado / altura).toFixed(4)})`;
    borboleta.style.transform = `translateY(${Math.min(altura - 30, andado).toFixed(1)}px)`;
  }
  const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(atualizar); } };
  new ResizeObserver(() => {
    linha.style.top = `${inicio.offsetTop + 24}px`;
    altura = contato.offsetTop - inicio.offsetTop - 24;
    linha.style.height = `${altura}px`;
    topoLinha = linha.getBoundingClientRect().top + scrollY;
    agendar();
  }).observe(principal);
  addEventListener('scroll', agendar, { passive: true });

  // um botão para parar o que se move sozinho
  const pausa = document.querySelector('.pausa');
  pausa.addEventListener('click', () => {
    parado = raiz.classList.toggle('parado');
    pausa.setAttribute('aria-pressed', parado);
    pausa.firstElementChild.textContent = parado ? 'Retomar animações' : 'Pausar animações';
    document.dispatchEvent(new CustomEvent('animacoes', { detail: { parado } }));
  });
})();
