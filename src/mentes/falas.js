import { mensagem } from './mensagens.js';

// "Olá, VOCÊ!!" → " ola voce "
// Os espaços das pontas fazem "oi" não ser achado dentro de "coisa".
const simplificar = (t) => ` ${t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim()} `;

// Mente de falas fixas. enviar(msg) manda um pedido ao mundo.
export function criarMenteFalas(dados, enviar, sortear = Math.random) {
  const ultima = new Map(); // evita repetir a mesma frase duas vezes seguidas
  let espera = null;

  function escolher(chave, frases) {
    let i = Math.floor(sortear() * frases.length);
    if (frases.length > 1 && i === ultima.get(chave)) i = (i + 1) % frases.length;
    ultima.set(chave, i);
    return frases[i];
  }

  function responder(chave, { frases, gesto, expressao }) {
    clearTimeout(espera);
    enviar(mensagem('pensando', { ativo: true }));
    const texto = escolher(chave, frases);
    espera = setTimeout(() => {
      enviar(mensagem('pensando', { ativo: false }));
      if (expressao) enviar(mensagem('expressao', { nome: expressao }));
      if (gesto) enviar(mensagem('gesto', { nome: gesto }));
      enviar(mensagem('falar', { texto }));
    }, dados.demora ?? 700);
  }

  function receber(m) {
    if (m.tipo === 'perto') responder('cumprimento', dados.cumprimento);
    if (m.tipo !== 'dito') return;
    const dito = simplificar(m.texto);
    // Ganha o assunto com a palavra-chave mais longa encontrada (a mais específica).
    let melhor = null;
    let tamanho = 0;
    for (const assunto of dados.assuntos) {
      for (const palavra of assunto.palavras) {
        const chave = simplificar(palavra);
        if (chave.length <= tamanho || !dito.includes(chave)) continue;
        melhor = assunto;
        tamanho = chave.length;
      }
    }
    responder(melhor?.id ?? 'nao-entendi', melhor ?? dados.naoEntendi);
  }

  return { receber, descartar: () => clearTimeout(espera) };
}
