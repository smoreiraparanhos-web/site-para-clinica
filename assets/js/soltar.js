/* "O que está pesando hoje?": as palavras afundam e somem.
   Nada é enviado, guardado ou registrado. A leitura de risco acontece só aqui, no aparelho da pessoa. */
(() => {
  const secao = document.getElementById('solte');
  const form = secao.querySelector('form');
  const campo = form.querySelector('input');
  const afunda = secao.querySelector('.afunda');
  const avisos = { pronto: secao.querySelector('.solto'), vida: secao.querySelector('.cuidado--vida'), perigo: secao.querySelector('.cuidado--perigo') };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = ms => new Promise(r => setTimeout(r, ms));

  const VIDA = /suicid|me mat(ar|o|ei)|me enforc|morrer|morta?\b.*\b(eu|estar|queria)|(queria|quero|melhor|prefer\w*) (\w+ )?mort|minha morte|nao quero (mais )?(viver|acordar|existir|estar aqui)|(nao|sem) (aguento|suporto|consigo)( mais)? (viver|a vida|isso|nada)|^(eu )?nao aguento mais$|(nao (quer\w*|precis\w*)|nunca)( mais)? (acordar|existir)|(quer\w*|prefer\w*) nao (mais )?(acordar|existir)|(dormir|deitar).*(nao|nunca)( mais)? acordar|sentido (em|de|na|da|pra|para) (viver|vida|continuar)|(cansad[ao]|cansei|farta?o?) d[ea] (viver|vida|existir)|(sentiria|sentiriam|sentir) (a )?minha falta|(melhor|bem) sem mim|nao (queria|devia) ter nascido|nao (queria|quero) estar viv|(tirar|acabar com|dar fim n?a?|terminar) (a )?(minha |propria |a )?(propria )?vida|acabar com tudo|por um fim|desistir (da vida|de viver|de tudo)|sem (vontade|motivo|razao) (de|para|pra) viver|sumir|desaparecer|me (cort|machuc|fer[ie]|mutil)|vida sem sentido|(pens\w*|vontade|desejo) (em |na |da |de )?morte|dar (um )?fim|automutila|overdose/;
  const PERIGO = /abus|estupr|viol[ea]n|me (bate|bateu|agrid|agred|ameac|persegue|forc)|apanh|espanc|agress|ameaca/;
  const limpar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();

  const focar = sim => { secao.dataset.foco = sim ? '1' : ''; };
  function mostrar(nome) {
    form.hidden = true;
    focar(true);
    Object.entries(avisos).forEach(([n, el]) => { el.hidden = n !== nome; });
    avisos[nome].focus({ preventScroll: true });
  }
  function voltar() {
    Object.values(avisos).forEach(el => { el.hidden = true; });
    form.hidden = false;
    focar(false);
    campo.focus({ preventScroll: true });
  }

  async function afundar(texto) {
    afunda.textContent = '';
    let n = 0;
    texto.split(/\s+/).forEach(palavra => {
      const p = document.createElement('span');
      [...palavra].forEach(c => {
        const l = document.createElement('i');
        l.textContent = c;
        l.style.cssText = `--i:${n++};--giro:${Math.round(Math.random() * 90 - 45)}deg;--lado:${Math.round(Math.random() * 70 - 35)}px`;
        p.append(l);
      });
      afunda.append(p, ' ');
    });
    const gota = (x, forca) => secao.dispatchEvent(new CustomEvent('gota', { detail: { x, y: .66, forca } }));
    await espera(1500);
    gota(.5, 1); await espera(420);
    gota(.36, .8); await espera(420);
    gota(.64, .8); await espera(2300 + n * 28);
    afunda.textContent = '';
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) { campo.focus(); return; }
    const t = limpar(texto);
    campo.value = '';
    if (VIDA.test(t)) return mostrar('vida');
    if (PERIGO.test(t)) return mostrar('perigo');
    form.hidden = true;
    focar(true);
    if (!calmo) await afundar(texto);
    mostrar('pronto');
  });
  secao.querySelectorAll('[data-voltar]').forEach(b => b.addEventListener('click', voltar));
})();
