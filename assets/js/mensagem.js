/* Mensagem em três toques: cada resposta abre a próxima pergunta e, no fim, o WhatsApp já vai escrito. */
(() => {
  const form = document.querySelector('.mensagem');
  const perguntas = [...form.querySelectorAll('fieldset')];
  const fim = form.querySelector('.mensagem__fim');
  const balao = fim.querySelector('.mensagem__texto');
  const link = fim.querySelector('a');
  const valor = nome => form.querySelector(`[name=${nome}]:checked`)?.value;

  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', () => {
    perguntas.forEach((p, i) => { if (i) p.hidden = !perguntas[i - 1].querySelector(':checked'); });
    const [quem, modo, turno] = ['quem', 'modo', 'turno'].map(valor);
    const completa = quem && modo && turno;
    fim.hidden = !completa;
    if (!completa) return;
    balao.textContent = `Oi! Vi o site da Acolher e procuro atendimento ${quem}, ${modo}, ${turno}. Vocês têm horário?`;
    link.href = `https://wa.me/5551998900520?text=${encodeURIComponent(balao.textContent)}`;
  });
  form.reset();
})();
