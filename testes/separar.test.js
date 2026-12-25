import test from 'node:test';
import assert from 'node:assert/strict';
import { separar } from '../src/interface/separar.js';

const cobre = (a, b) => Math.abs(a.x - b.x) < (a.largura + b.largura) / 2 - 0.01
  && a.y > b.y - b.altura + 0.01 && a.y - a.altura < b.y - 0.01;

test('balões que se cobrem se separam; os outros ficam onde estão', () => {
  const [a, b, c] = separar([
    { x: 100, y: 300, largura: 160, altura: 50 }, { x: 140, y: 290, largura: 160, altura: 50 }, { x: 400, y: 295, largura: 100, altura: 50 },
  ]);
  assert.equal(a.y, 300);
  assert.equal(b.y, 244);
  assert.equal(c.y, 295);
});

test('com lugar de sobra, três balões sorteados nunca se cobrem', () => {
  let s = 5;
  const sorteio = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2000; i++) {
    const caixas = Array.from({ length: 3 }, () => ({ x: 100 + sorteio() * 200, y: 400 + sorteio() * 150, largura: 60 + sorteio() * 200, altura: 40 + sorteio() * 60 }));
    separar(caixas, 0);
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) assert.ok(!cobre(caixas[a], caixas[b]), JSON.stringify(caixas));
  }
});
