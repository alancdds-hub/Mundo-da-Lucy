// Botões "Vem cá" e "Ir até ela", em HTML por cima do canvas. Não sabem quem anda.
export function criarBotoes({ aoChamar, aoIr }) {
  const caixa = document.createElement('div');
  caixa.id = 'acoes';
  caixa.hidden = true;
  const botao = (id, aoClicar) => {
    const b = Object.assign(document.createElement('button'), { id, type: 'button' });
    b.addEventListener('click', aoClicar);
    caixa.appendChild(b);
    return b;
  };
  const chamar = botao('botao-chamar', aoChamar);
  const ir = botao('botao-ir', aoIr);
  ir.textContent = '🚶 Ir até ela';
  document.body.appendChild(caixa);
  let oferecido = null;

  // nome: de quem os botões falam; null esconde.
  function mostrar(nome) {
    if (nome === oferecido) return;
    oferecido = nome;
    caixa.hidden = nome === null;
    if (nome !== null) chamar.textContent = `🐾 Vem cá, ${nome}`;
  }

  return { mostrar };
}
