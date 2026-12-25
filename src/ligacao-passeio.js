// Liga os botões de passeio aos Muses e ao visitante: de quem se fala, chamar e ir até lá.
import * as THREE from 'three';
import { criarBotoes } from './interface/botoes.js';
import { lugarPerto } from './personagens/caminho.js';

const JA_ESTA_PERTO = 1.6; // metros: os botões não serviriam para nada

export function criarLigacaoDoPasseio({ muses, visitante, colisao, camera, conversaAberta }) {
  const visao = new THREE.Frustum();
  const matriz = new THREE.Matrix4();
  const meio = new THREE.Vector3();
  let alvo = null;

  const distancia = (muse) => Math.hypot(muse.posicao.x - visitante.posicao.x, muse.posicao.z - visitante.posicao.z);

  const botoes = criarBotoes({
    aoChamar() {
      visitante.parar(); // senão os dois andam e se desencontram
      alvo?.irPertoDe(visitante.posicao);
    },
    aoIr() {
      if (!alvo) return;
      alvo.parar(); // ela espera
      const outros = colisao.colisores.filter((c) => c !== visitante.colisor);
      const lugar = lugarPerto(visitante.posicao, alvo.posicao, outros, colisao.limite, visitante.colisor.raio);
      if (!lugar) return;
      alvo.virarPara(lugar.ponto); // já de frente para quem vem
      visitante.seguir(lugar.rota, alvo.posicao);
    },
  });

  // O mais próximo entre os que estão longe o bastante e aparecem na tela (ou quase ao lado).
  function escolher() {
    visao.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let achado = null;
    let menor = Infinity;
    for (const muse of muses) {
      const d = distancia(muse);
      if (d <= JA_ESTA_PERTO || d >= menor) continue;
      meio.copy(muse.posicao).setY(muse.corpo.altura / 2);
      if (d > 5 && !visao.containsPoint(meio)) continue;
      achado = muse;
      menor = d;
    }
    return achado;
  }

  // Chamar depois de desenhar o quadro: usa a câmera já no lugar.
  function atualizar() {
    alvo = conversaAberta() ? null : escolher();
    botoes.mostrar(alvo?.nome ?? null);
  }

  return { atualizar };
}
