import test from 'node:test';
import assert from 'node:assert/strict';
import { criarGestos, DURACAO } from '../src/comum/gestos.js';

test('cada gesto acaba no tempo dele', () => {
  for (const [nome, duracao] of Object.entries(DURACAO)) {
    const g = criarGestos();
    g.iniciar(nome);
    assert.equal(g.atualizar(duracao - 0.01, false).nome, nome);
    assert.equal(g.atualizar(0.02, false).nome, null);
  }
});

test('andar cancela a dança, não o aceno; o novo gesto substitui; nome desconhecido não faz nada', () => {
  const g = criarGestos();
  g.iniciar('dancar');
  assert.equal(g.atualizar(0.1, true).nome, null);
  g.iniciar('acenar');
  assert.equal(g.atualizar(0.1, true).nome, 'acenar');
  g.iniciar('pular');
  g.iniciar('voar');
  assert.equal(g.atualizar(0.35, false).nome, 'pular');
  assert.ok(Math.abs(g.atualizar(0, false).altura - 0.45) < 1e-9);
});
