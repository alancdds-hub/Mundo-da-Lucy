// Liga o painel de conversa aos Muses: quem está perto, abrir, fechar e levar as mensagens.
// Fica fora do main.js para ele continuar só montando as peças.
import { criarConversa } from './interface/conversa.js';
import { mensagem } from './mentes/mensagens.js';
import { suavizarAngulo } from './comum/numeros.js';

const PERTO = 2.5; // metros: vira o alvo da conversa
const LONGE = 3.5; // deixa de ser (a folga evita o botão piscando)
const ENTRE_CUMPRIMENTOS = 60000; // ms, por Muse

export function criarLigacaoDaConversa({ muses, visitante, entrada, tela }) {
  const cumprimentados = new Map(); // muse → hora do último "perto"
  let alvo = null;
  let com = null; // quem está na conversa aberta

  tela.tabIndex = -1; // para o foco poder voltar ao jardim
  const conversa = criarConversa({
    aoAbrir() {
      com = alvo;
      entrada.ativar(false);
      visitante.parar();
      com.parar();
      com.virarPara(visitante.posicao);
    },
    aoEnviar(texto) {
      com.avisar(mensagem('dito', { quem: 'visitante', texto }));
    },
    aoFechar() {
      com = null;
      entrada.ativar(true);
      tela.focus();
    },
  });

  const distancia = (muse) => Math.hypot(muse.posicao.x - visitante.posicao.x, muse.posicao.z - visitante.posicao.z);

  function procurarAlvo() {
    let achado = alvo && distancia(alvo) <= LONGE ? alvo : null;
    let menor = PERTO;
    for (const muse of muses) {
      if (!muse.temMente) continue;
      const d = distancia(muse);
      if (d >= menor) continue;
      achado = muse;
      menor = d;
    }
    return achado;
  }

  function mudarAlvo(novo) {
    alvo = novo;
    conversa.mostrarBotao(alvo?.nome ?? null);
    if (!alvo) return;
    const agora = performance.now();
    if (agora - (cumprimentados.get(alvo) ?? -Infinity) < ENTRE_CUMPRIMENTOS) return;
    cumprimentados.set(alvo, agora);
    alvo.avisar(mensagem('perto', { quem: 'visitante' }));
  }

  function atualizar(dt) {
    if (com) {
      if (distancia(com) > LONGE) return conversa.fechar();
      const { rotation } = visitante.corpo.raiz;
      const rumo = Math.atan2(com.posicao.x - visitante.posicao.x, com.posicao.z - visitante.posicao.z);
      rotation.y = suavizarAngulo(rotation.y, rumo, 12, dt);
      return;
    }
    const novo = procurarAlvo();
    if (novo !== alvo) mudarAlvo(novo);
  }

  return {
    atualizar,
    get aberta() { return conversa.aberta; },
    aoFalar: (muse, texto) => conversa.receber(muse.nome, texto),
    aoPensar: (muse, ativo) => conversa.pensando(ativo, muse.nome),
  };
}
