/* WhatsApp, menu, tema do topo, pausa e dúvidas */
(() => {
  const raiz = document.documentElement;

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

  // topo, botão fixo e seção atual acompanham a rolagem
  const topo = document.querySelector('.topo');
  const temas = [...document.querySelectorAll('[data-tema]')].filter(s => s !== topo);
  const fixo = document.querySelector('.zap-fixo');
  const abertura = document.getElementById('inicio');
  const equipe = document.getElementById('equipe');
  const contato = document.getElementById('contato');
  const alvos = links.map(a => document.querySelector(a.hash));
  let pedido = false, parado = false, subindo = false, antes = scrollY;

  function atualizar() {
    pedido = false;
    // o botão fixo volta quando a pessoa sobe a página, para não cobrir a leitura
    if (Math.abs(scrollY - antes) > 6) { subindo = scrollY < antes; antes = scrollY; }
    const sob = temas.find(s => { const r = s.getBoundingClientRect(); return r.top <= 34 && r.bottom > 34; });
    // sobre a água o topo é transparente; quando o palco sai de cena, ganha fundo
    if (sob) topo.dataset.tema = sob.dataset.tema === 'agua' && sob.getBoundingClientRect().bottom < innerHeight - 20 ? 'papel' : sob.dataset.tema;
    // abertura, equipe e contato já têm o próprio botão
    const e = equipe.getBoundingClientRect();
    const naEquipe = e.top < innerHeight && e.bottom > innerHeight * .3;
    fixo.classList.toggle('is-visivel', subindo && !naEquipe && abertura.getBoundingClientRect().bottom < innerHeight * .5 && contato.getBoundingClientRect().top > innerHeight);
    let atual = -1;
    alvos.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) atual = i; });
    links.forEach((a, i) => i === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(atualizar); } };
  addEventListener('scroll', agendar, { passive: true });
  agendar();

  // um botão para parar o que se move sozinho
  const pausa = document.querySelector('.pausa');
  pausa.addEventListener('click', () => {
    parado = raiz.classList.toggle('parado');
    pausa.setAttribute('aria-pressed', parado);
    pausa.firstElementChild.textContent = parado ? 'Retomar animações' : 'Pausar animações';
    document.dispatchEvent(new CustomEvent('animacoes', { detail: { parado } }));
  });
})();
