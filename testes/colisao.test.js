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

// Anda em linha reta para -z, a partir de (0, 5), e devolve onde parou.
function andar(colisao, opcoes) {
  const p = { x: 0, z: 5 };
  colisao.mover(p, 0, -10, opcoes);
  return p;
}

test('quem passa "ignorar" atravessa só aquele colisor', () => {
  const meu = { x: 0, z: 2, raio: 0.5 };
  const muro = { x: 0, z: -2, largura: 4, fundo: 1 };
  const colisao = criarColisao({ limite: 14.5, colisores: [meu, muro] });
  assert.ok(andar(colisao).z > 2, 'devia parar no primeiro');
  const p = andar(colisao, { ignorar: meu });
  assert.ok(Math.abs(p.z - (-1.15)) < 1e-9, `devia parar no muro, parou em ${p.z}`);
});

test('mover colisor.x move o obstáculo', () => {
  const colisor = { x: 0, z: 0, raio: 1 };
  const colisao = criarColisao({ limite: 14.5, colisores: [colisor] });
  assert.ok(andar(colisao).z > 1);
  colisor.x = 8;
  assert.ok(Math.abs(andar(colisao).z + 5) < 1e-9, 'devia passar direto');
});

test('adicionar e remover: lista viva, sem mexer na original', () => {
  const originais = [];
  const colisao = criarColisao({ limite: 14.5, colisores: originais });
  const colisor = colisao.adicionar({ x: 0, z: 0, raio: 1 });
  assert.deepEqual(colisao.colisores, [colisor]);
  assert.equal(originais.length, 0);
  assert.ok(andar(colisao).z > 1);
  colisao.remover(colisor);
  colisao.remover(colisor); // de novo: não faz nada
  assert.ok(Math.abs(andar(colisao).z + 5) < 1e-9, 'devia passar direto');
});

test('raio de quem anda vale para círculo e retângulo', () => {
  const circulo = criarColisao({ limite: 14.5, colisores: [{ x: 0, z: 0, raio: 1 }] });
  assert.ok(Math.abs(andar(circulo, { raio: 1 }).z - 2) < 1e-9);
  const muro = criarColisao({ limite: 14.5, colisores: [{ x: 0, z: 0, largura: 4, fundo: 1 }] });
  assert.ok(Math.abs(andar(muro, { raio: 1 }).z - 1.5) < 1e-9);
});
