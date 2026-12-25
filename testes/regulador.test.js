import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRegulador } from '../src/comum/regulador.js';

// Aparelho de mentira: hz da tela e quanto demora um quadro em cada nível.
function simular({ hz, demora, segundos }) {
  const mudancas = [];
  const regulador = criarRegulador({ niveis: 4, aoMudar: (n) => mudancas.push(n) });
  let agora = 0;
  let desenhados = 0;
  const batida = 1000 / hz;
  while (agora < segundos * 1000) {
    const desenhou = regulador.quadro(agora);
    if (desenhou && agora > (segundos - 5) * 1000) desenhados++;
    const gasto = desenhou ? demora(regulador.nivel, agora) : 0.5;
    agora += Math.max(1, Math.ceil(gasto / batida)) * batida;
  }
  return { mudancas, nivel: regulador.nivel, fps: desenhados / 5 };
}

test('aparelho bom de 60 Hz fica na melhor qualidade', () => {
  const r = simular({ hz: 60, demora: () => 8, segundos: 60 });
  assert.deepEqual(r.mudancas, []);
  assert.ok(Math.abs(r.fps - 60) < 2, r.fps);
});

test('tela de 120 Hz desenha 60 vezes, sem mudar a qualidade', () => {
  const r = simular({ hz: 120, demora: () => 5, segundos: 60 });
  assert.deepEqual(r.mudancas, []);
  assert.ok(Math.abs(r.fps - 60) < 3, r.fps);
});

test('tela de 90 Hz não é cortada pela metade', () => {
  const r = simular({ hz: 90, demora: () => 8, segundos: 30 });
  assert.ok(r.fps > 80, r.fps);
});

test('aparelho fraco desce até ficar bom e para de tentar subir', () => {
  const r = simular({ hz: 60, demora: (n) => [55, 45, 24, 15][n], segundos: 240 });
  assert.equal(r.nivel, 2, JSON.stringify(r));
  assert.ok(r.mudancas.length <= 8, `trocou ${r.mudancas.length} vezes`);
});

test('um engasgo passageiro não baixa a qualidade; uma pausa longa também não', () => {
  const regulador = criarRegulador({ niveis: 4, aoMudar: () => assert.fail('mudou') });
  let agora = 0;
  for (let i = 0; i < 3000; i++) agora += (i > 1000 && i < 1040 ? 60 : 16.7), regulador.quadro(agora);
  agora += 60000;
  for (let i = 0; i < 600; i++) agora += 16.7, regulador.quadro(agora);
});

test('no limite entre dois níveis, desiste de subir em vez de ficar trocando', () => {
  const r = simular({ hz: 60, demora: (n) => [60, 40, 15, 10][n], segundos: 400 });
  assert.equal(r.nivel, 2, JSON.stringify(r));
  assert.ok(r.mudancas.length <= 8, JSON.stringify(r));
});
