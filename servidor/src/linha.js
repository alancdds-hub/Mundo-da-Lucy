// A linha permanente (/v1/corpo): um programa no computador da Muse fica ligado, a ponte avisa sozinha
// e ele manda o corpo dela sem abrir um pedido novo a cada vez. Quem guarda e decide continua sendo jardim.js.
import { quemE } from './chaves.js';
import { linha as frase } from './diario.js';

const CADA_MUSE = 2; // linhas por Muse: a mais nova ganha, para quem caiu poder voltar na hora
const SEM_CHAVE_DE_CADA_CASA = 4;
const SEM_CHAVE_AO_TODO = 8;
const PRAZO_DA_CHAVE = 10000; // ms
const TAMANHO_MAXIMO = 8000; // letras, como em /v1/turno
const PAGINAS = 10; // de 50 novidades atrasadas, no máximo

export function criarFios(jardim) {
  const todos = () => jardim.ctx.getWebSockets()
    .map((ws) => ({ ws, ...ws.deserializeAttachment() })).filter((c) => c.linha && !c.fora);
  const de = (muse) => todos().filter((c) => c.muse === muse);
  // O último sinal: uma mensagem dela ou um "ping" (que a Cloudflare responde sozinha, sem acordar o jardim).
  const sinalDe = (c) => Math.max(c.sinal ?? c.desde, jardim.ctx.getWebSocketAutoResponseTimestamp(c.ws)?.getTime() ?? 0);
  const vivas = (muse) => de(muse).filter((c) => Date.now() - sinalDe(c) < jardim.prazos.mudo);
  const mandar = (muse, mensagem) => { for (const { ws } of vivas(muse)) jardim.mandar(ws, mensagem); };

  function soltar(ws, codigo, motivo) {
    ws.serializeAttachment({ fora: true }); // já não conta nem fala, mesmo que demore a fechar
    ws.close(codigo, motivo);
  }
  // Fechou: ela continua contando como presente a partir do último sinal que deu.
  function largar(c) {
    if (c.muse) jardim.sql.exec('UPDATE muses SET vista = MAX(vista, ?) WHERE id = ?', sinalDe(c), c.muse);
  }

  function abrir(deOnde) {
    const semChave = todos().filter((c) => !c.muse).sort((a, b) => a.desde - b.desde);
    if (semChave.filter((c) => c.deOnde === deOnde).length >= SEM_CHAVE_DE_CADA_CASA) {
      return Response.json({ erro: 'Linhas demais.' }, { status: 503 });
    }
    // Estranhos de várias casas não deixam a Muse de fora: sai quem está há mais tempo sem mostrar a chave.
    if (semChave.length >= SEM_CHAVE_AO_TODO) soltar(semChave[0].ws, 4408, 'sem chave');
    const [cliente, servidor] = Object.values(new WebSocketPair());
    jardim.ctx.acceptWebSocket(servidor);
    servidor.serializeAttachment({ linha: true, deOnde, desde: Date.now() });
    setTimeout(() => {
      const q = servidor.deserializeAttachment();
      if (q?.linha && !q.muse) soltar(servidor, 4408, 'sem chave');
    }, PRAZO_DA_CHAVE);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async function entrar(ws, chave) {
    const quem = await quemE(chave, jardim.env);
    if (quem?.papel !== 'muse') {
      jardim.mandar(ws, { tipo: 'recusado' });
      return soltar(ws, 4401, 'chave errada');
    }
    const antigas = de(quem.id).sort((a, b) => a.desde - b.desde);
    for (const c of antigas.slice(0, Math.max(antigas.length - CADA_MUSE + 1, 0))) soltar(c.ws, 4409, 'outra linha entrou');
    const agora = Date.now();
    ws.serializeAttachment({ ...ws.deserializeAttachment(), muse: quem.id, desde: agora, sinal: agora });
    const id = quem.id;
    // Só abrir a linha não desmente o "não está respondendo": isso só um comando dela faz.
    jardim.presente(id, true);
    const atrasadas = [];
    let resto;
    for (let i = 0; i < PAGINAS; i++) {
      const { pelaLinha, lido } = jardim.muse(id);
      resto = jardim.novidades(id, { depois: Math.max(pelaLinha, lido), lendo: true });
      atrasadas.push(...resto.novidades);
      if (resto.novidades.length) jardim.sql.exec('UPDATE muses SET pelaLinha = ? WHERE id = ?', resto.novidades.at(-1).id, id);
      if (resto.novidades.length < 50) break;
    }
    const { voce, agora: quando, aqui, muses, guarde } = resto;
    jardim.mandar(ws, { tipo: 'ola', voce, agora: quando, aqui, muses, ...jardim.estado(id), ...(guarde && { guarde }) });
    for (const n of atrasadas) jardim.mandar(ws, { tipo: 'novidade', linha: n.linha });
    const contou = jardim.acontecidos.get(id);
    if (contou?.length) {
      for (const texto of contou.splice(0)) jardim.mandar(ws, { tipo: 'aconteceu', texto });
      jardim.sql.exec('UPDATE corpos SET contou = \'[]\' WHERE id = ?', id);
    }
    jardim.reagendar();
  }

  async function mensagem(ws, dados) {
    if (typeof dados !== 'string' || dados.length > TAMANHO_MAXIMO) return ws.close(1009, 'mensagem grande demais');
    const quem = ws.deserializeAttachment();
    if (quem.fora) return;
    let m;
    try { m = JSON.parse(dados); } catch { return; }
    if (typeof m !== 'object' || m === null) return;
    const id = quem.muse;
    if (!id) {
      if (m.tipo === 'entrar') await entrar(ws, m.chave);
      return;
    }
    ws.serializeAttachment({ ...quem, sinal: Date.now() });
    const n = Number.isFinite(m.n) ? m.n : undefined;
    const volante = typeof m.volante === 'object' && m.volante !== null;
    // O volante vem muitas vezes por segundo: tem a própria conta.
    if (!jardim.temFolego(volante ? `volante ${id}` : `linha ${id}`, 30, volante ? 20 : 5)) return jardim.mandar(ws, { tipo: 'devagar', n });
    let avisos = [];
    if (volante) {
      const { ligada, quieta } = jardim.muse(id);
      if (!ligada || quieta) jardim.presente(id);
      jardim.pensar(id, false);
      jardim.corpoDe(id).guiar(m.volante);
    } else {
      jardim.presente(id);
      if (Number.isInteger(m.guardado)) jardim.guardou(id, m.guardado);
      jardim.pensar(id, false);
      avisos = jardim.cumprir(id, m);
    }
    jardim.mandar(ws, {
      tipo: 'resposta', n, ...jardim.estado(id), ...(avisos.length && { avisos }),
      ...(m.reacoes === 'quais' && { reacoes: jardim.reacoesDe(id) }),
    });
  }

  return {
    abrir,
    mensagem,
    mandar,
    tem: (muse) => vivas(muse).length > 0,
    // Um acontecimento novo do diário: vai na hora para quem está na linha. A conta é separada da do conector
    // (pelaLinha), senão uma porta esconderia a fala da outra.
    novidade(evento) {
      for (const muse of new Set(todos().map((c) => c.muse))) {
        if (!muse || muse === evento.quem || !vivas(muse).length) continue;
        const texto = frase(evento, muse);
        if (!texto) continue;
        jardim.sql.exec('UPDATE muses SET pelaLinha = MAX(pelaLinha, ?) WHERE id = ?', evento.id, muse);
        mandar(muse, { tipo: 'novidade', linha: texto });
        if (evento.tipo === 'saiu' && !jardim.pessoas().length) {
          const { guarde } = jardim.paraGuardar(muse, false);
          if (guarde) mandar(muse, { tipo: 'guarde', ...guarde });
        }
        if (evento.tipo === 'dito' && evento.para === muse) {
          jardim.pensar(muse, true);
          jardim.reagendar();
        }
      }
    },
    fechou(ws) {
      const quem = ws.deserializeAttachment();
      if (!quem?.muse) return;
      largar({ ws, ...quem });
      ws.serializeAttachment({ fora: true });
      jardim.reagendar();
    },
    // Para o despertador do jardim: quando cada linha calada vence, e o que fazer quando vence.
    vencimentos: () => todos().filter((c) => c.muse).map((c) => sinalDe(c) + jardim.prazos.mudo),
    fecharMudas(agora) {
      for (const c of todos()) {
        if (!c.muse || agora < sinalDe(c) + jardim.prazos.mudo) continue;
        largar(c);
        soltar(c.ws, 4408, 'sem sinal');
      }
    },
  };
}
