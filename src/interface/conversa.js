// Botão "Conversar" e painel de texto, em HTML por cima do canvas. Não sabe quem responde.
// Texto entra na página só com textContent (docs/CONTRATOS.md, seção 5).

const MAXIMO = 100; // mensagens guardadas por Muse, só enquanto a página está aberta

function criar(tag, propriedades, pai) {
  const elemento = Object.assign(document.createElement(tag), propriedades);
  pai.appendChild(elemento);
  return elemento;
}

export function criarConversa({ aoEnviar, aoAbrir, aoFechar }) {
  const historicos = new Map(); // nome → [{ de, texto }]
  const pensandoAgora = new Set();
  let oferecido = null; // de quem o botão fala: { nome, artigo }
  let presente = true; // a mente dela está ligada?
  let atual = null; // nome de quem está na conversa aberta

  const botao = criar('button', { id: 'botao-conversa', type: 'button', hidden: true }, document.body);
  const painel = criar('section', { id: 'conversa', hidden: true }, document.body);
  const topo = criar('header', {}, painel);
  const titulo = criar('h2', {}, topo);
  const situacao = criar('span', { className: 'situacao' }, topo);
  const sair = criar('button', { type: 'button', className: 'fechar', textContent: '✕', ariaLabel: 'Fechar a conversa' }, topo);
  const lista = criar('div', { className: 'mensagens' }, painel);
  lista.setAttribute('role', 'log');
  lista.setAttribute('aria-live', 'polite');
  const pontos = criar('p', { className: 'mensagem muse pensando', textContent: '…', hidden: true }, lista);
  pontos.setAttribute('aria-hidden', 'true');
  const formulario = criar('form', {}, painel);
  const campo = criar('input', {
    type: 'text', maxLength: 300, autocomplete: 'off', enterKeyHint: 'send', placeholder: 'Escreva aqui…', ariaLabel: 'Sua mensagem',
  }, formulario);
  const enviar = criar('button', { type: 'submit', textContent: 'Enviar' }, formulario);

  const rolar = () => { lista.scrollTop = lista.scrollHeight; };

  function mostrarMensagem({ de, texto }) {
    const linha = document.createElement('p');
    linha.className = `mensagem ${de}`;
    linha.textContent = texto;
    lista.insertBefore(linha, pontos);
    // O último filho são os pontos de "pensando", que não contam.
    if (lista.childElementCount > MAXIMO + 1) lista.firstElementChild.remove();
    rolar();
  }

  function guardar(nome, de, texto) {
    const historico = historicos.get(nome) ?? [];
    historicos.set(nome, historico);
    historico.push({ de, texto });
    if (historico.length > MAXIMO) historico.shift();
    if (nome === atual) mostrarMensagem({ de, texto });
  }

  function atualizarBotao() {
    botao.hidden = !oferecido || atual !== null;
    if (!oferecido) return;
    const quem = `${oferecido.artigo} ${oferecido.nome}`;
    botao.textContent = presente ? `💬 Conversar com ${quem}` : `✉️ Recado para ${quem}`;
  }

  // quem: { nome, artigo } ou null. ligada: false quando a Muse não está do outro lado; o que se escreve vira recado.
  function mostrarBotao(quem, ligada = true) {
    if (quem === oferecido && ligada === presente) return;
    oferecido = quem;
    presente = ligada;
    situacao.textContent = ligada ? '' : 'não está aqui agora: deixe um recado';
    atualizarBotao();
  }

  // Conversa de outros dias, para o começo da lista. antigas: [{ de, texto }]
  function lembrar(nome, antigas) {
    historicos.set(nome, [...antigas, ...(historicos.get(nome) ?? [])].slice(-MAXIMO));
  }

  function abrir(nome) {
    if (nome === atual) return;
    fechar();
    atual = nome;
    titulo.textContent = nome;
    lista.replaceChildren(pontos);
    pontos.hidden = !pensandoAgora.has(nome);
    painel.hidden = false;
    atualizarBotao();
    for (const mensagem of historicos.get(nome) ?? []) mostrarMensagem(mensagem);
    rolar();
    // No toque, focar sozinho abriria o teclado por cima do jardim.
    if (window.matchMedia('(pointer: fine)').matches) campo.focus();
    aoAbrir?.(nome);
  }

  function fechar() {
    if (atual === null) return;
    atual = null;
    campo.value = '';
    campo.blur();
    painel.hidden = true;
    atualizarBotao();
    aoFechar?.();
  }

  function pensando(sim, nome = atual) {
    if (sim) pensandoAgora.add(nome);
    else pensandoAgora.delete(nome);
    if (nome !== atual) return;
    pontos.hidden = !sim;
    rolar();
  }

  botao.addEventListener('click', () => abrir(oferecido.nome));
  sair.addEventListener('click', fechar);
  window.addEventListener('keydown', (e) => e.key === 'Escape' && !e.isComposing && fechar());
  // Sem isto, tocar em "Enviar" tira o foco do campo e o teclado do celular fecha.
  enviar.addEventListener('pointerdown', (e) => e.preventDefault());
  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto || atual === null) return;
    campo.value = '';
    guardar(atual, 'visitante', texto);
    aoEnviar?.(texto);
  });

  // O teclado do celular cobre o que está preso embaixo: o painel segue a área visível.
  const vv = window.visualViewport;
  const acompanhar = () => {
    painel.style.setProperty('--topo', `${vv.offsetTop}px`);
    painel.style.setProperty('--baixo', `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    painel.style.setProperty('--visivel', `${vv.height}px`);
    rolar();
  };
  vv?.addEventListener('resize', acompanhar);
  vv?.addEventListener('scroll', acompanhar);

  return {
    mostrarBotao,
    abrir,
    fechar,
    pensando,
    receber: (nome, texto) => guardar(nome, 'muse', texto),
    lembrar,
    get aberta() { return atual !== null; },
    // Quantos pixels da tela o painel tapa: coluna à direita (deitado) ou faixa embaixo (em pé).
    coberto() {
      if (painel.hidden) return { direita: 0, baixo: 0 };
      return painel.offsetLeft > 0
        ? { direita: window.innerWidth - painel.offsetLeft, baixo: 0 }
        : { direita: 0, baixo: window.innerHeight - painel.offsetTop };
    },
  };
}
