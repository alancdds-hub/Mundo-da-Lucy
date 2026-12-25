// Tocar numa Muse escolhe com quem se fala e a quem os botões se referem. Sem toque, vale a mais próxima.
import * as THREE from 'three';

const DURA = 30; // segundos
const FOLGA = 28; // px em volta do corpo: dedo não é preciso

export function criarEscolha({ muses, camera }) {
  const pe = new THREE.Vector3();
  const topo = new THREE.Vector3();
  let escolhida = null;
  let resta = 0;

  const naTela = (v) => {
    v.project(camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight, atras: v.z > 1 };
  };

  // Toque rápido em (x, y) da tela. Devolve a Muse tocada, ou null.
  function tocar(x, y) {
    let achada = null;
    let menor = Infinity;
    for (const muse of muses) {
      const distancia = camera.position.distanceTo(muse.posicao);
      const a = naTela(pe.copy(muse.posicao));
      const b = naTela(topo.copy(muse.posicao).setY(muse.corpo.altura));
      const meia = Math.abs(a.y - b.y) * 0.3 + FOLGA;
      if (a.atras || distancia > menor || Math.abs(x - (a.x + b.x) / 2) > meia || y > a.y + FOLGA || y < b.y - FOLGA) continue;
      achada = muse;
      menor = distancia;
    }
    if (achada) {
      escolhida = achada;
      resta = DURA;
    }
    return achada;
  }

  function atualizar(dt) {
    resta -= dt;
    if (resta <= 0) escolhida = null;
  }

  return { tocar, atualizar, get escolhida() { return escolhida; } };
}
