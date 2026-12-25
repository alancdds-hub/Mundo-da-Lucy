// Liga os botões de passeio aos Muses e ao visitante: de quem se fala, chamar e ir até lá.
import * as THREE from 'three';
import { criarBotoes } from './interface/botoes.js';
import { lugarPerto } from './personagens/caminho.js';

const JA_ESTA_PERTO = 1.6; // metros: os botões não serviriam para nada
const FORA_DA_TELA = 100; // metros a mais na conta de quem não aparece

// aoChamar(muse) e aoIr(muse): o visitante chamou alguém ou foi até alguém.
export function criarLigacaoDoPasseio({
  muses, visitante, colisao, camera, conversaAberta, escolhida, aoChamar = () => {}, aoIr = () => {}, chamarDeLonge = () => false,
}) {
  const visao = new THREE.Frustum();
  const matriz = new THREE.Matrix4();
  const meio = new THREE.Vector3();
  let alvo = null;

  const distancia = (muse) => Math.hypot(muse.posicao.x - visitante.posicao.x, muse.posicao.z - visitante.posicao.z);

  const botoes = criarBotoes({
    aoChamar() {
      visitante.parar(); // senão os dois andam e se desencontram
      if (!alvo) return;
      if (!chamarDeLonge(alvo)) alvo.irPertoDe(visitante.posicao);
      aoChamar(alvo);
    },
    aoIr() {
      if (!alvo) return;
      alvo.parar(); // ela espera
      const outros = colisao.colisores.filter((c) => c !== visitante.colisor);
      const lugar = lugarPerto(visitante.posicao, alvo.posicao, outros, colisao.limite, visitante.colisor.raio);
      if (!lugar) return;
      alvo.virarPara(lugar.ponto); // já de frente para quem vem
      visitante.seguir(lugar.rota, alvo.posicao);
      aoIr(alvo);
    },
  });

  // O mais próximo entre os que estão longe o bastante; quem aparece na tela tem preferência.
  // Fora da tela também serve: atrás da casa é justamente quando faz falta chamar.
  function escolher() {
    visao.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const tocada = escolhida();
    if (tocada && distancia(tocada) > JA_ESTA_PERTO) return tocada;
    let achado = null;
    let menor = Infinity;
    for (const muse of muses) {
      const d = distancia(muse);
      if (d <= JA_ESTA_PERTO) continue;
      meio.copy(muse.posicao).setY(muse.corpo.altura / 2);
      const nota = visao.containsPoint(meio) ? d : d + FORA_DA_TELA;
      if (nota >= menor) continue;
      achado = muse;
      menor = nota;
    }
    return achado;
  }

  // Chamar depois de desenhar o quadro: usa a câmera já no lugar.
  function atualizar() {
    alvo = conversaAberta() ? null : escolher();
    botoes.mostrar(alvo);
  }

  return { atualizar };
}
