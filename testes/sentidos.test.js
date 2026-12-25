// O que a Muse percebe: distância, lado e ordem.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sentir } from '../servidor/src/sentidos.js';
import { PLANTA } from '../src/mundo/planta.js';

const corpo = { x: 0, z: 5, giro: 0 }; // olhando para +z

test('graus e lado: 0 é a frente, mais é a esquerda dela', () => {
  const nomes = new Map([
    ['frente', { x: 0, z: 7, v: 0 }], ['esquerda', { x: 2.1, z: 5, v: 1 }], ['direita', { x: -3, z: 5, v: 0 }], ['atras', { x: 0, z: 1, v: 0 }],
  ]);
  assert.deepEqual(sentir({ corpo, nomes }).map(({ nome, metros, graus, lado, andando }) => [nome, metros, graus, lado, andando]), [
    ['frente', 2, 0, 'à frente', false], ['esquerda', 2.1, 90, 'à esquerda', true], ['direita', 3, -90, 'à direita', false], ['atras', 4, 180, 'atrás', false],
  ]);
  // Virada 90 graus para a esquerda, o que estava à esquerda fica à frente.
  assert.equal(sentir({ corpo: { ...corpo, giro: Math.PI / 2 }, nomes })[1].lado, 'à frente');
  // Os limites: até 25° é à frente; mais de 150° é atrás.
  const em = (g) => sentir({ corpo, nomes: new Map([['a', { x: Math.sin((g * Math.PI) / 180), z: 5 + Math.cos((g * Math.PI) / 180) }]]) })[0].lado;
  assert.deepEqual([24, 26, -26, 149, 151, -151].map(em), ['à frente', 'à esquerda', 'à direita', 'à esquerda', 'atrás', 'atrás']);
});

test('gente primeiro, depois os lugares, do mais perto ao mais longe; visita sem número; no máximo 12', () => {
  const nomes = new Map([['visita-0a1b2c3d', { x: 9, z: 9, v: 0 }], ['alan', { x: 1, z: 5, v: 0 }]]);
  const vejo = sentir({ corpo, lugares: PLANTA.lugares, nomes });
  assert.deepEqual(vejo.slice(0, 2).map((v) => v.nome), ['alan', 'visita']);
  const lugares = vejo.slice(2);
  assert.equal(lugares.length, Object.keys(PLANTA.lugares).length);
  assert.equal(lugares[0].nome, 'patio');
  assert.deepEqual(lugares.map((l) => l.metros), lugares.map((l) => l.metros).toSorted((a, b) => a - b));
  assert.ok(!JSON.stringify(vejo).includes('0a1b2c3d'));
  const multidao = new Map(Array.from({ length: 30 }, (_, i) => [`g${i}`, { x: i / 10, z: 5 }]));
  assert.equal(sentir({ corpo, lugares: PLANTA.lugares, nomes: multidao }).length, 12);
});

test('no mesmo ponto não sai número estranho', () => {
  assert.deepEqual(sentir({ corpo, nomes: new Map([['a', { x: 0, z: 5 }]]) }), [{ nome: 'a', metros: 0, graus: 0, lado: 'à frente', andando: false }]);
});
