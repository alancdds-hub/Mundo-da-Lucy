// Liga o jardim à ponte (servidor/), onde as Muses de verdade se conectam. Uma conexão só, para todas.
// Não tem three nem página: roda também no teste em Node.
import { limparPedido, mensagem } from './mensagens.js';

const BATIDA = 25000; // ms entre um "ping" e outro
const SEM_RESPOSTA = 10000; // ms para o "pong" chegar
const TENTATIVAS = [1000, 2000, 4000, 8000, 15000, 30000]; // ms até tentar de novo
const PENSANDO_DEMAIS = 180000;
const ACABOU = new Set(['fechada', 'recusada', 'sozinho']); // daqui não se tenta de novo
const ENTRE_CHEGADAS = 600000; // "chegou perto" no máximo a cada 10 minutos por Muse

const GENTE = new Set(['ola', 'chegou', 'foi', 'onde', 'fez', 'anfitriao', 'chamar', 'murmurio']);

// chave: sem ela, entra como visita, que vê e é vista mas não conversa.
// aoMudar(): mudou a ligação ou a presença de alguém. aoFalarDepois(id, texto): fala que chegou durante uma queda.
// aoGente(m): notícia sobre quem está no jardim.
export function criarPonte({
  endereco, chave, aoMudar = () => {}, aoFalarDepois = () => {}, aoGente = () => {}, Conexao = globalThis.WebSocket,
}) {
  const destinos = new Map(); // muse → enviar(pedido, para) do corpo dela; para: a outra Muse, se a fala é entre elas
  const muses = new Map(); // muse → { ligada, faltam }
  const porConfirmar = new Map(); // ref → mensagem ainda não recebida pela ponte
  const relogios = new Map(); // muse → fim do "pensando" que mostramos por conta própria
  const chegadas = new Map(); // muse → hora do último "chegou perto"
  let conexao = null;
  let estado = 'ligando';
  let historico = [];
  let ultimaFala = 0;
  let tentativa = 0;
  let batida = null;
  let prazo = null;
  let novaTentativa = null;
  let contador = 0;
  const sessao = Math.random().toString(36).slice(2, 10);

  function mudar(novo) {
    estado = novo;
    aoMudar();
  }

  const mandar = (m) => {
    if (conexao?.readyState === 1) conexao.send(JSON.stringify({ v: 1, ...m }));
  };

  function pensando(id, ativo) {
    clearTimeout(relogios.get(id));
    relogios.delete(id);
    if (ativo) relogios.set(id, setTimeout(() => pensando(id, false), PENSANDO_DEMAIS));
    destinos.get(id)?.(mensagem('pensando', { ativo }));
  }

  const RECEBER = {
    ola(m) {
      tentativa = 0;
      muses.clear();
      for (const [id, dados] of Object.entries(m.muses)) muses.set(id, dados);
      // Primeira vez: tudo é passado. Depois de uma queda: o que chegou no meio ainda é novidade.
      if (!ultimaFala) historico = m.historico;
      else for (const f of m.historico) if (f.id > ultimaFala && muses.has(f.quem)) aoFalarDepois(f.quem, f.texto);
      ultimaFala = m.historico.at(-1)?.id ?? ultimaFala;
      for (const espera of porConfirmar.values()) mandar(espera);
      mudar('aberta');
    },
    situacao(m) {
      for (const [id, dados] of Object.entries(m.muses)) muses.set(id, dados);
      aoMudar();
    },
    presenca({ muse, ligada }) {
      muses.set(muse, { ...muses.get(muse), ligada });
      if (!ligada) pensando(muse, false);
      aoMudar();
    },
    guardou({ muse, faltam }) {
      muses.set(muse, { ...muses.get(muse), faltam });
      aoMudar();
    },
    pedido({ muse, pedido, para, id }) {
      const limpo = limparPedido(pedido);
      if (!limpo) return;
      if (id) ultimaFala = Math.max(ultimaFala, id);
      if (limpo.tipo === 'pensando') return pensando(muse, limpo.ativo);
      if (relogios.has(muse)) pensando(muse, false); // antes do pedido, senão apaga a expressão que ela pediu
      destinos.get(muse)?.(limpo, muses.has(para) ? para : null);
    },
    recebido({ ref, ligada }) {
      const { para } = porConfirmar.get(ref) ?? {};
      porConfirmar.delete(ref);
      if (para && ligada) pensando(para, true);
    },
    recusado() { mudar(chave ? 'recusada' : 'sozinho'); },
    cheio() { mudar('sozinho'); },
  };

  function ligar() {
    clearTimeout(novaTentativa);
    if (ACABOU.has(estado) || (conexao && conexao.readyState < 2)) return;
    if (estado === 'pausada') estado = 'ligando';
    const esta = new Conexao(`${endereco.replace(/^http/, 'ws')}/v1/mundo`);
    conexao = esta;
    esta.onopen = () => {
      mandar(chave ? { tipo: 'entrar', chave } : { tipo: 'entrar', visita: true });
      batida = setInterval(() => {
        esta.send('ping');
        prazo ??= setTimeout(() => esta.close(), SEM_RESPOSTA); // linha muda: melhor ligar de novo
      }, BATIDA);
    };
    esta.onmessage = ({ data }) => {
      clearTimeout(prazo);
      prazo = null;
      if (data === 'pong') return;
      let m;
      try { m = JSON.parse(data); } catch { return; }
      if (Object.hasOwn(RECEBER, m?.tipo)) RECEBER[m.tipo](m);
      if (GENTE.has(m?.tipo)) aoGente(m);
    };
    esta.onclose = () => {
      if (conexao !== esta) return;
      clearInterval(batida);
      clearTimeout(prazo);
      prazo = null;
      conexao = null;
      if (ACABOU.has(estado) || estado === 'pausada') return;
      for (const id of destinos.keys()) pensando(id, false);
      const pausa = TENTATIVAS[Math.min(tentativa++, TENTATIVAS.length - 1)];
      novaTentativa = setTimeout(ligar, pausa * (0.8 + Math.random() * 0.4));
      mudar('caiu');
    };
  }

  // A mente de uma Muse (contrato "Mente"): quem pensa está do outro lado da ponte.
  function mente(id, enviar) {
    destinos.set(id, enviar);
    return {
      receber(m) {
        if (m.tipo === 'dito') {
          const ref = `${sessao}-${++contador}`;
          const dito = { tipo: 'dito', para: id, texto: m.texto, ref };
          porConfirmar.set(ref, dito); // se a ligação cair, vai de novo quando voltar
          mandar(dito);
        } else if (m.tipo === 'perto') {
          const agora = Date.now();
          if (agora - (chegadas.get(id) ?? -Infinity) < ENTRE_CHEGADAS) return;
          chegadas.set(id, agora);
          fez('chegou-perto', id);
        }
      },
      descartar() { destinos.delete(id); },
      conversa: Boolean(chave), // a visita vê os gestos dela, mas não conversa
      get ligada() { return estado === 'aberta' && Boolean(muses.get(id)?.ligada); },
    };
  }

  // O que a pessoa faz no jardim, para virar lembrança. Sem ligação, a ação se perde: só a conversa espera.
  function fez(nome, para = null, valor = null) {
    mandar({ tipo: 'fez', nome, para, valor });
  }

  ligar();
  return {
    mente,
    fez,
    mandar,
    podeConversar: Boolean(chave),
    // Pede de novo quem está ligada e quanto falta cada uma guardar; a resposta vem por aoMudar().
    perguntar() { mandar({ tipo: 'situacao' }); },
    // Voltou para a aba ou a internet voltou: não esperar a próxima tentativa.
    tentarJa() { if (estado === 'caiu' || estado === 'pausada') ligar(); },
    // Aba escondida há um tempo: a visita acabou, e as Muses podem guardar o que viveram. tentarJa() volta.
    pausar() {
      if (ACABOU.has(estado)) return;
      clearTimeout(novaTentativa);
      estado = 'pausada';
      conexao?.close();
    },
    fechar() {
      estado = 'fechada';
      clearTimeout(novaTentativa);
      for (const relogio of relogios.values()) clearTimeout(relogio);
      conexao?.close();
    },
    get estado() { return estado; },
    get historico() { return historico; },
    muses,
  };
}
