/* Comportamentos da página: entradas automáticas, topo, menu, WhatsApp e pausa */
(() => {
  const raiz = document.documentElement;

  // mensagem pronta no WhatsApp (cada serviço leva o próprio assunto)
  const padrao = 'Olá! Vi o site da Acolher e gostaria de saber sobre os horários de atendimento.';
  document.querySelectorAll('[data-zap]').forEach(a => {
    a.href = `https://wa.me/5551998900520?text=${encodeURIComponent(a.dataset.zap || padrao)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // títulos viram palavras, para entrarem uma a uma (o <em> é preservado)
  document.querySelectorAll('[data-titulo]').forEach(titulo => {
    let n = 0;
    const dividir = no => [...no.childNodes].forEach(filho => {
      if (filho.nodeType === 1) return dividir(filho);
      const pedacos = filho.textContent.split(/(\s+)/).filter(Boolean).map(p => {
        if (/^\s+$/.test(p)) return p;
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = p;
        s.style.setProperty('--w', n++);
        return s;
      });
      filho.replaceWith(...pedacos);
    });
    dividir(titulo);
  });

  // cada elemento aparece uma vez, sozinho; irmãos entram em sequência
  const revelar = new IntersectionObserver(itens => itens.forEach(i => {
    if (!i.isIntersecting) return;
    i.target.classList.add('visivel');
    revelar.unobserve(i.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.anim, [data-titulo]').forEach(el => {
    if (el.closest('.abertura')) return;
    const irmaos = [...el.parentElement.children].filter(c => c.classList.contains('anim'));
    el.style.setProperty('--i', Math.max(0, irmaos.indexOf(el)));
    revelar.observe(el);
  });
  // a abertura entra assim que as fontes estão prontas
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))])
    .then(() => requestAnimationFrame(() => document.querySelectorAll('.abertura, .abertura h1').forEach(el => el.classList.add('visivel'))));

  // topo, barra de leitura, seção atual e botão fixo
  const topo = document.querySelector('[data-topo]');
  const abertura = document.querySelector('.abertura');
  const contato = document.getElementById('contato');
  const fixo = document.querySelector('[data-zap-fixo]');
  const links = [...document.querySelectorAll('.menu a')];
  const alvos = links.map(a => document.querySelector(a.hash));
  let pedido = false;
  function atualizar() {
    pedido = false;
    const naAbertura = abertura.getBoundingClientRect().bottom > 90;
    topo.classList.toggle('is-sobre-imagem', naAbertura);
    topo.classList.toggle('is-solido', !naAbertura);
    fixo.classList.toggle('is-visivel', !naAbertura && contato.getBoundingClientRect().top > innerHeight * 0.6);
    const total = raiz.scrollHeight - innerHeight;
    raiz.style.setProperty('--lido', total > 0 ? (scrollY / total).toFixed(4) : 0);
    let atual = -1;
    alvos.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) atual = i; });
    links.forEach((a, i) => i === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(atualizar); } };
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar);
  atualizar();

  // menu do celular
  const botao = document.querySelector('.topo__abrir');
  const rotulo = botao.querySelector('em');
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
  matchMedia('(max-width: 980px)').addEventListener('change', e => { if (!e.matches) menu(false); });

  // um botão para parar tudo que se move sozinho
  const pausa = document.querySelector('.pausa');
  pausa.addEventListener('click', () => {
    const parado = document.body.classList.toggle('parado');
    pausa.setAttribute('aria-pressed', parado);
    pausa.firstElementChild.textContent = parado ? 'Retomar animações' : 'Pausar animações';
    document.dispatchEvent(new CustomEvent('animacoes', { detail: { parado } }));
  });
})();
