import test from 'node:test';
import assert from 'node:assert/strict';
import { criarLembrancas } from '../src/ligacao-lembrancas.js';
import { acaoExiste } from '../servidor/src/diario.js';

function montar() {
  const feitos = [];
  const visitante = { posicao: { x: 0, z: 9 } };
  const lembrancas = criarLembrancas({
    ponte: { fez: (...a) => feitos.push(a) }, visitante, lugares: { fonte: { x: 2, z: 2 }, casa: { x: 0, z: -6 } },
  });
  const passar = (segundos) => { for (let i = 0; i < segundos * 10; i++) lembrancas.atualizar(0.1); };
  return { feitos, visitante, lembrancas, passar };
}

test('ficar num lugar conta uma vez, e de novo só depois de um tempo', () => {
  const { feitos, visitante, passar } = montar();
  passar(60);
  assert.deepEqual(feitos, [], 'longe de tudo não conta');
  Object.assign(visitante.posicao, { x: 2, z: 3 });
  passar(10);
  assert.deepEqual(feitos, [], 'passar rápido não conta');
  passar(15);
  assert.deepEqual(feitos, [['ficou-na-fonte']]);
  passar(300);
  assert.equal(feitos.length, 1);
  passar(600);
  assert.equal(feitos.length, 2);
});

test('todo nome que o jardim manda existe no diário da ponte', () => {
  const { feitos, visitante, lembrancas, passar } = montar();
  for (const gesto of ['acenar', 'dancar', 'pular']) lembrancas.fezGesto(gesto, { id: 'lucy' });
  lembrancas.fezGesto('acenar', null);
  lembrancas.chamou({ id: 'lucy' });
  lembrancas.foiAte({ id: 'lucy' });
  Object.assign(visitante.posicao, { x: 0, z: -6 });
  passar(25);
  assert.equal(feitos.length, 7);
  for (const [nome] of feitos) assert.ok(acaoExiste(nome), nome);
});

test('visita sem chave: nada é mandado e nada quebra', () => {
  const lembrancas = criarLembrancas({ ponte: null, visitante: { posicao: { x: 0, z: 0 } }, lugares: {} });
  lembrancas.fezGesto('acenar', null);
  lembrancas.chamou({ id: 'lucy' });
  lembrancas.atualizar(1);
});
