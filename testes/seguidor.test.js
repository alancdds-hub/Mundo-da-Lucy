import test from 'node:test';
import assert from 'node:assert/strict';
import { criarSeguidor } from '../src/comum/seguidor.js';

test('segue quem anda sem soquinhos e para no lugar certo', () => {
  const real = { x: 0, z: 0 };
  const visto = { x: 0, z: 0 };
  const seguidor = criarSeguidor(visto);
  const passo = 1 / 60;
  let menor = Infinity;
  let maior = 0;
  for (let i = 0; i < 300; i++) {
    const anda = i < 240;
    if (anda) real.x += 3 * passo;
    if (i % 8 === 0 || i === 240) seguidor.noticia({ ...real, giro: Math.PI / 2, v: anda ? 3 : 0 }); // 7,5 vezes por segundo
    const antes = visto.x;
    seguidor.atualizar(passo);
    const velocidade = (visto.x - antes) / passo;
    if (i > 60 && i < 235) { menor = Math.min(menor, velocidade); maior = Math.max(maior, velocidade); }
  }
  assert.ok(menor > 2.4 && maior < 3.6, `velocidade entre ${menor.toFixed(2)} e ${maior.toFixed(2)}`);
  assert.ok(Math.abs(visto.x - real.x) < 0.02, `parou em ${visto.x}, devia ser ${real.x}`);
});

test('sem notícia nova, não sai andando sozinho para sempre', () => {
  const visto = { x: 0, z: 0 };
  const seguidor = criarSeguidor(visto);
  seguidor.noticia({ x: 0, z: 1, giro: 0, v: 3 });
  for (let i = 0; i < 600; i++) seguidor.atualizar(1 / 60);
  assert.ok(visto.z < 2.1, `foi até ${visto.z}`);
});

test('salto grande: aparece no lugar', () => {
  const visto = { x: 0, z: 0 };
  criarSeguidor(visto).noticia({ x: 10, z: -10, giro: 0, v: 0 });
  assert.deepEqual(visto, { x: 10, z: -10 });
});
