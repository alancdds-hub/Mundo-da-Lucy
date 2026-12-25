import test from 'node:test';
import assert from 'node:assert/strict';
import { criarColisao } from '../src/jogador/colisao.js';
import { acharCaminho } from '../src/personagens/caminho.js';

const colisores = [
  { x: 0, z: -10, largura: 6, fundo: 4.5 }, { x: -8, z: -2, raio: 0.42 },
  { x: 0, z: 0, raio: 1.9 }, { x: 4, z: 4, raio: 0.35 },
];
const colisao = criarColisao({ limite: 14.5, colisores });

let semente = 7;
const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
function lugarLivre() {
  for (;;) {
    const p = { x: sorteio() * 29 - 14.5, z: sorteio() * 29 - 14.5 };
    const q = { ...p };
    colisao.mover(q, 1e-9, 0);
    if (Math.hypot(q.x - p.x, q.z - p.z) < 1e-6) return p;
  }
}

test('de qualquer lugar livre se chega a qualquer outro', () => {
  for (let i = 0; i < 1000; i++) {
    const p = lugarLivre();
    const destino = lugarLivre();
    const rota = acharCaminho(p, destino, colisores, 14.5);
    assert.ok(rota, 'sem caminho');
    let passos = 0;
    for (const alvo of rota) {
      while (Math.hypot(alvo.x - p.x, alvo.z - p.z) > 0.08 && passos++ < 3000) {
        const d = Math.hypot(alvo.x - p.x, alvo.z - p.z);
        const passo = Math.min(1.6 / 30, d);
        colisao.mover(p, ((alvo.x - p.x) / d) * passo, ((alvo.z - p.z) / d) * passo);
      }
    }
    assert.ok(Math.hypot(p.x - destino.x, p.z - destino.z) < 0.1, 'não chegou');
  }
});

test('destino dentro da casa não tem caminho', () => {
  assert.equal(acharCaminho({ x: 0, z: 5 }, { x: 0, z: -10 }, colisores, 14.5), null);
});
