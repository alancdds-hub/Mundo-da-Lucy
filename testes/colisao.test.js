import test from 'node:test';
import assert from 'node:assert/strict';
import { criarColisao } from '../src/jogador/colisao.js';

test('ninguém atravessa a fonte nem a cerca', () => {
  const colisao = criarColisao({ limite: 14.5, colisores: [{ x: 0, z: 0, raio: 1.9 }] });
  const p = { x: 0.1, z: 9 };
  for (let i = 0; i < 2000; i++) {
    colisao.mover(p, Math.sin(i) * 0.3, -0.1);
    assert.ok(Math.hypot(p.x, p.z) >= 2.24, 'entrou na fonte');
    assert.ok(Math.abs(p.x) <= 14.5 && Math.abs(p.z) <= 14.5, 'saiu do jardim');
  }
});
