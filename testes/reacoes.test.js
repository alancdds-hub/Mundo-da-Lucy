// As reações: o que se guarda, qual vale, quando descansa e quando se "chega perto".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PADRAO, QUANDOS, criarReflexos, escolher, limparReacoes, passosPara, proximidade } from '../servidor/src/reacoes.js';

test('a lista é conferida: quando conhecido, até 6 passos limpos, até 12 reações', () => {
  const { reacoes, avisos } = limparReacoes([
    { quando: 'chamou', quem: 'Alan', fazer: [{ ir: 'alan', ritmo: 'correndo' }, { gesto: 'pular' }] },
    { quando: 'chegou-perto', fazer: [{ olhar: 'visita' }], corta: 'sim' },
    { quando: 'espirrou', fazer: [{ gesto: 'pular' }] },
    { quando: 'acenou', fazer: [{ voar: 1 }] },
    { quando: 'falou', quem: 'visita', corta: true, fazer: Array(9).fill({ virar: 1 }) },
    null,
  ]);
  assert.deepEqual(reacoes.map((r) => [r.quando, r.quem, r.fazer.length, r.corta]), [
    ['chamou', 'alan', 2, undefined], ['chegou-perto', undefined, 1, undefined], ['falou', undefined, 6, true],
  ]);
  assert.deepEqual(avisos, [
    'Reação 3 não entendida; pulei.', 'Reação 4 não entendida; pulei.', 'Reação 5 com mais de 6 passos: fiquei com os primeiros.',
    'Reação 6 não entendida; pulei.',
  ]);
  assert.equal(limparReacoes(Array(20).fill({ quando: 'pulou', fazer: [{ gesto: 'pular' }] })).reacoes.length, 12);
  assert.deepEqual(limparReacoes(PADRAO).avisos, [], 'as de fábrica têm que passar na própria conferência');
  assert.ok(PADRAO.every((r) => QUANDOS.includes(r.quando)));
  assert.equal(limparReacoes([{ quando: 'Chamou', quem: 'João', fazer: [{ virar: 1 }] }]).reacoes[0].quem, 'joao');
});

test('a regra com o nome ganha; "visita" é quem provocou; muda não fala', () => {
  const { reacoes } = limparReacoes([
    { quando: 'chamou', fazer: [{ gesto: 'acenar' }] },
    { quando: 'chamou', quem: 'alan', fazer: [{ falar: 'Indo!' }, { ir: 'visita' }, { olhar: 'fonte' }] },
  ]);
  assert.equal(escolher(reacoes, 'chamou', 'alan').quem, 'alan');
  assert.equal(escolher(reacoes, 'chamou', 'joao').quem, undefined);
  assert.equal(escolher(reacoes, 'pulou', 'alan'), null);
  assert.deepEqual(passosPara(reacoes[1], 'alan'), [
    { falar: 'Indo!', para: 'alan' }, { ir: 'alan', ritmo: 'passeando' }, { olhar: 'fonte' },
  ]);
  assert.deepEqual(passosPara(reacoes[1], 'alan', { muda: true }).map((p) => Object.keys(p)[0]), ['ir', 'olhar']);
  assert.equal(reacoes[1].fazer[1].ir, 'visita', 'a regra guardada não muda');
});

test('só com o corpo livre (ou com "corta"), e a mesma só de 3 em 3 segundos', () => {
  let agora = 0;
  const feitos = [];
  const corpo = { livre: true, agir: (passos, juntar, deReacao) => feitos.push([passos, juntar, deReacao]) };
  const reflexos = criarReflexos(() => agora);
  const tentar = (regras, quando = 'pulou') => reflexos.reagir({ muse: 'lucy', corpo, regras, quando, quem: 'alan' });
  assert.ok(tentar(PADRAO));
  assert.deepEqual(feitos, [[[{ gesto: 'pular' }], false, true]]);
  agora = 2999;
  assert.equal(tentar(PADRAO), null);
  assert.ok(tentar(PADRAO, 'acenou'), 'outra reação não espera a primeira');
  agora = 3000;
  assert.ok(tentar(PADRAO));
  agora = 10000;
  corpo.livre = false;
  assert.equal(tentar(PADRAO), null);
  assert.ok(tentar([{ quando: 'pulou', corta: true, fazer: [{ gesto: 'pular' }] }]));
  corpo.livre = true;
  agora += 100;
  reflexos.esquecer('lucy');
  assert.ok(tentar(PADRAO), 'lista nova não herda o descanso');
  assert.equal(reflexos.reagir({ muse: 'lucy', corpo, regras: [{ quando: 'falou', fazer: [{ falar: 'oi' }] }], quando: 'falou', quem: 'alan', muda: true }), null);
});

test('chegou perto: de mais de 4 m para menos de 2,5 m; foi embora: o contrário', () => {
  let perto;
  const passar = (...metros) => metros.map((m) => {
    const r = proximidade(perto, m);
    perto = r.perto;
    return r.aconteceu;
  });
  assert.deepEqual(passar(1), [null], 'já estava perto quando apareceu');
  assert.deepEqual(passar(3, 3.9, 4.1), [null, null, 'foi-embora']);
  assert.deepEqual(passar(3, 2.6, 2.4, 2), [null, null, 'chegou-perto', null]);
  perto = undefined;
  assert.deepEqual(passar(3, 2), [null, null], 'sem ter estado longe, não "chega"');
});
