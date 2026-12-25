import test from 'node:test';
import assert from 'node:assert/strict';
import { lugaresDoDia, QUANTOS } from '../src/comum/esconderijos.js';
import { acharCaminho } from '../src/personagens/caminho.js';

const colisores = [
  { x: 0, z: -10, largura: 6, fundo: 4.5 }, { x: -8, z: -2, raio: 0.42 }, { x: 0, z: 0, raio: 1.89 }, { x: -3.75, z: 4.5, raio: 0.12 },
];

test('em qualquer dia do ano há oito corações, e dá para chegar em todos', () => {
  for (let mes = 1; mes <= 12; mes++) {
    for (let dia = 1; dia <= 31; dia++) {
      const lugares = lugaresDoDia(20270000 + mes * 100 + dia, colisores);
      assert.equal(lugares.length, QUANTOS, `${dia}/${mes}`);
      for (const l of lugares) assert.ok(acharCaminho({ x: 0, z: 9 }, l, colisores, 14.5), `${dia}/${mes}: ${JSON.stringify(l)}`);
    }
  }
});

test('o mesmo dia dá os mesmos lugares; outro dia, outros', () => {
  assert.deepEqual(lugaresDoDia(20270101, colisores), lugaresDoDia(20270101, colisores));
  assert.notDeepEqual(lugaresDoDia(20270101, colisores), lugaresDoDia(20270102, colisores));
});
