// Os outros que estão no jardim: um corpo para cada um, seguindo o que chega de longe.
import { criarSeguidor } from '../comum/seguidor.js';
import { limitar } from '../comum/numeros.js';

const PLACA_INTEIRA = 6; // metros da câmera; mais perto, a placa encolhe junto e não cobre a tela

// criarCorpo({ id, papel }) → corpo (contrato "Corpo") já com a placa.
export function criarOutros({ cena, criarCorpo }) {
  const gente = new Map(); // id → { corpo, seguidor }

  function chegou({ id, papel, ...onde }) {
    if (gente.has(id)) return;
    const corpo = criarCorpo({ id, papel });
    corpo.raiz.visible = false; // até saber onde está
    corpo.raiz.userData.pessoa = id;
    cena.add(corpo.raiz);
    gente.set(id, { corpo, seguidor: criarSeguidor(corpo.raiz.position) });
    if (Number.isFinite(onde.x)) noticia(id, onde);
  }

  function foi(id) {
    gente.get(id)?.corpo.descartar();
    gente.delete(id);
  }

  function noticia(id, onde) {
    const pessoa = gente.get(id);
    if (!pessoa) return;
    pessoa.seguidor.noticia(onde);
    pessoa.corpo.raiz.visible = true;
  }

  // olho: a posição da câmera.
  function atualizar(dt, olho) {
    for (const { corpo, seguidor } of gente.values()) {
      const { giro, v } = seguidor.atualizar(dt);
      corpo.raiz.rotation.y = giro;
      corpo.andar(v);
      corpo.atualizar(dt);
      const { placa } = corpo.raiz.userData;
      const { x, z } = corpo.raiz.position;
      const longe = Math.hypot(olho.x - x, olho.y - placa.position.y, olho.z - z);
      placa.scale.set(0.8, 0.3, 1).multiplyScalar(limitar(longe / PLACA_INTEIRA, 0.3, 1));
    }
  }

  return {
    chegou, foi, noticia, atualizar,
    fez: (id, gesto) => gente.get(id)?.corpo.gesto(gesto),
    onde: (id) => gente.get(id)?.corpo.raiz.position,
    limpar() { for (const id of [...gente.keys()]) foi(id); },
  };
}
