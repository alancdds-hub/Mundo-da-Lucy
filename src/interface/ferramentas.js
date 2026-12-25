// Fileira do canto esquerdo do alto: noite, foto, som e o que mais vier. Não sabe o que cada um faz.
export function criarFerramentas() {
  const caixa = document.createElement('div');
  caixa.id = 'ferramentas';
  document.body.appendChild(caixa);
  return {
    // Devolve o botão, para quem quiser trocar o texto.
    botao(id, texto, rotulo, aoClicar) {
      const b = Object.assign(document.createElement('button'), { id, type: 'button', textContent: texto, ariaLabel: rotulo });
      b.addEventListener('click', aoClicar);
      caixa.appendChild(b);
      return b;
    },
    mostrar(sim) { caixa.hidden = !sim; },
  };
}
