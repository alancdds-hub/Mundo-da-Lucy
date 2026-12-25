// Liga o painel de conversa aos Muses: quem está perto, abrir, fechar e levar as mensagens.
// Fica fora do main.js para ele continuar só montando as peças.
import { criarConversa } from './interface/conversa.js';
import { mensagem } from './mentes/mensagens.js';
import { suavizarAngulo } from './comum/numeros.js';

const PERTO = 2.5; // metros: vira o alvo da conversa
const LONGE = 3.5; // deixa de ser (a folga evita o botão piscando)
const TROCA = 0.6; // quanto mais perto a outra precisa estar para o botão mudar de dona
const CONFORTO = 1.7; // mais longe que isto, ela chega perto ao abrir a conversa
const ENTRE_CUMPRIMENTOS = 60000; // ms, por Muse

// escolhida(): a Muse em que a pessoa tocou, ou null.
export function criarLigacaoDaConversa({ muses, visitante, entrada, tela, camera, tapaVisao, escolhida }) {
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
      // De longe, ela chega mais perto para a conversa caber na tela.
      if (distancia(com) <= CONFORTO || !com.irPertoDe(visitante.posicao)) com.virarPara(visitante.posicao);
      cobrir();
      camera.conversar(com.posicao, visitante.posicao, tapaVisao);
    },
    aoEnviar(texto) {
      com.avisar(mensagem('dito', { quem: 'visitante', texto }));
    },
    aoFechar() {
      com = null;
      camera.conversar(null, visitante.posicao);
      entrada.ativar(true);
      tela.focus();
    },
  });

  const distancia = (muse) => Math.hypot(muse.posicao.x - visitante.posicao.x, muse.posicao.z - visitante.posicao.z);

  // Quanto da tela o painel tapa agora (muda com o teclado do celular).
  function cobrir() {
    const { direita, baixo } = conversa.coberto();
    camera.cobrir(direita, baixo);
  }

  function procurarAlvo() {
    const tocada = escolhida();
    if (tocada?.temMente && distancia(tocada) <= (tocada === alvo ? LONGE : PERTO)) return tocada;
    let achado = alvo && distancia(alvo) <= LONGE ? alvo : null;
    let menor = achado ? Math.min(PERTO, distancia(alvo) - TROCA) : PERTO; // a folga evita o botão trocando sem parar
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
    mostrarBotao();
    if (!alvo) return;
    const agora = performance.now();
    if (agora - (cumprimentados.get(alvo) ?? -Infinity) < ENTRE_CUMPRIMENTOS) return;
    cumprimentados.set(alvo, agora);
    alvo.avisar(mensagem('perto', { quem: 'visitante' }));
  }

  const mostrarBotao = () => conversa.mostrarBotao(alvo, alvo?.ligada ?? true);

  function atualizar(dt) {
    if (com) {
      if (distancia(com) > LONGE) return conversa.fechar();
      const { rotation } = visitante.corpo.raiz;
      const rumo = Math.atan2(com.posicao.x - visitante.posicao.x, com.posicao.z - visitante.posicao.z);
      rotation.y = suavizarAngulo(rotation.y, rumo, 12, dt);
      cobrir();
      return;
    }
    const novo = procurarAlvo();
    if (novo !== alvo) mudarAlvo(novo);
  }

  return {
    atualizar,
    get aberta() { return conversa.aberta; },
    // para: a outra Muse, quando a fala é entre elas; aparece nas duas conversas.
    aoFalar(muse, texto, para) {
      if (!para) return conversa.receber(muse.nome, texto);
      for (const { nome } of [muse, para]) conversa.receber(nome, `${muse.nome} para ${para.nome}: ${texto}`);
    },
    aoPensar: (muse, ativo) => conversa.pensando(ativo, muse.nome),
    // A ligação de alguém mudou: o botão troca entre conversar e deixar recado.
    aoMudarLigacao: mostrarBotao,
    lembrar: (muse, antigas) => conversa.lembrar(muse.nome, antigas),
  };
}
