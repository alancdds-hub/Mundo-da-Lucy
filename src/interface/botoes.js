// Botões de passeio e de gestos, em HTML por cima do canvas. Não sabem quem anda nem quem gesticula.
const GESTOS = [['acenar', '👋 Acenar'], ['dancar', '💃 Dançar'], ['pular', '⬆️ Pular']];

export function criarBotoesDeGesto({ aoGesto, aoOlhar }) {
  const caixa = document.createElement('div');
  caixa.id = 'gestos';
  const botao = (id, texto, aoClicar) => {
    const b = Object.assign(document.createElement('button'), { id, type: 'button', textContent: texto });
    b.addEventListener('click', aoClicar);
    caixa.appendChild(b);
    return b;
  };
  for (const [nome, texto] of GESTOS) botao(`botao-${nome}`, texto, () => aoGesto(nome));
  botao('botao-olhar', '👁', aoOlhar).ariaLabel = 'Alternar entre primeira e terceira pessoa';
  document.body.appendChild(caixa);
  return { mostrar(sim) { caixa.hidden = !sim; } };
}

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
