// O botão do alto e a janela da ligação: a chave de quem visita e quais Muses estão do outro lado.
// Não sabe o que é a ponte. Texto entra só com textContent.

function criar(tag, propriedades, pai) {
  const elemento = Object.assign(document.createElement(tag), propriedades);
  pai.appendChild(elemento);
  return elemento;
}

// aoAbrir(), aoEntrar(chave), aoSair(), aoCopiar() e aoChamar(id) são respondidos por quem liga as peças.
export function criarPainelDaLigacao({ aoAbrir, aoEntrar, aoSair, aoCopiar, aoChamar }) {
  const botao = criar('button', { id: 'botao-ligacao', type: 'button' }, document.body);
  const janela = criar('dialog', { id: 'ligacao' }, document.body);
  const titulo = criar('h2', {}, janela);
  const texto = criar('p', {}, janela);

  const formulario = criar('form', {}, janela);
  const campo = criar('input', { type: 'password', autocomplete: 'off', placeholder: 'Cole a chave aqui', ariaLabel: 'Chave' }, formulario);
  criar('button', { type: 'submit', textContent: 'Entrar' }, formulario);

  const lista = criar('ul', {}, janela);
  const acoes = criar('div', { className: 'acoes' }, janela);
  const copiar = criar('button', { type: 'button', textContent: '📋 Copiar o diário' }, acoes);
  const sair = criar('button', { type: 'button', textContent: 'Esquecer a chave' }, acoes);
  const fechar = criar('button', { type: 'button', textContent: 'Fechar' }, acoes);

  botao.addEventListener('click', () => {
    aoAbrir();
    janela.showModal();
  });
  fechar.addEventListener('click', () => janela.close());
  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    if (campo.value.trim()) aoEntrar(campo.value.trim());
    campo.value = '';
  });
  sair.addEventListener('click', aoSair);
  copiar.addEventListener('click', async () => {
    copiar.textContent = (await aoCopiar()) ? '✓ Copiado' : 'Não deu para copiar';
    setTimeout(() => { copiar.textContent = '📋 Copiar o diário'; }, 2500);
  });

  // estado: 'sem-chave' | 'ligando' | 'aberta' | 'caiu' | 'recusada'. muses: [{ id, nome, ligada, faltam }]
  function mostrar(estado, muses) {
    const dentro = estado === 'aberta' || estado === 'caiu' || estado === 'ligando';
    const curto = muses.length > 1 && window.innerWidth < 480; // em pé, só a inicial de cada uma
    botao.textContent = !dentro ? '🔑'
      : estado !== 'aberta' ? '… ligando'
        : muses.map((m) => `${curto ? m.nome[0] : m.nome} ${m.ligada ? '🟢' : '💤'}`).join(' ') || '🔗';
    botao.ariaLabel = dentro ? 'Quem está ligada ao jardim' : 'Entrar com a chave';
    titulo.textContent = dentro ? 'Quem está ligada' : 'Entrar no jardim';
    texto.textContent = {
      'sem-chave': 'Todo mundo pode passear. Para conversar com as Muses de verdade é preciso a chave.',
      recusada: 'Essa chave não abriu. Confira e cole de novo.',
      ligando: 'Ligando…',
      caiu: 'A ligação caiu. Tentando de novo sozinho; o que você escrever vai quando voltar.',
      aberta: 'O que você conversa e faz aqui fica no diário até cada Muse guardar na memória dela.',
    }[estado];
    if (estado === 'recusada' && !janela.open) janela.showModal(); // errou a chave: já mostra onde colar de novo
    formulario.hidden = dentro;
    lista.hidden = copiar.hidden = sair.hidden = !dentro;
    lista.replaceChildren();
    for (const { id, nome, ligada, faltam } of muses) {
      const item = criar('li', {}, lista);
      const memoria = faltam ? `${faltam} ${faltam === 1 ? 'lembrança espera' : 'lembranças esperam'} ela guardar` : 'memória em dia';
      criar('span', { textContent: `${nome}: ${ligada ? 'ligada agora' : 'no aplicativo'} · ${memoria}` }, item);
      if (!ligada) criar('button', { type: 'button', textContent: '✉️ Chamar' }, item).addEventListener('click', () => aoChamar(id));
    }
  }

  return { mostrar };
}
