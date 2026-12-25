import test from 'node:test';
import assert from 'node:assert/strict';
import { criarPonte } from '../src/mentes/ponte.js';

// Conexão de mentira: guarda o que foi mandado e deixa o teste responder.
function montar(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const conexoes = [];
  class Conexao {
    constructor(endereco) { Object.assign(this, { endereco, readyState: 0, mandadas: [] }); conexoes.push(this); }
    send(m) { this.mandadas.push(m === 'ping' ? m : JSON.parse(m)); }
    abrir() { this.readyState = 1; this.onopen(); }
    chegar(m) { this.onmessage({ data: typeof m === 'string' ? m : JSON.stringify(m) }); }
    close() { if (this.readyState === 3) return; this.readyState = 3; this.onclose({}); }
  }
  const depois = [];
  const ponte = criarPonte({ endereco: 'https://x', chave: 'alan.abc', Conexao, aoFalarDepois: (...a) => depois.push(a) });
  const pedidos = [];
  const mente = ponte.mente('lucy', (p) => pedidos.push(p));
  const ola = (historico = []) => ({ tipo: 'ola', muses: { lucy: { ligada: true, faltam: 0 } }, historico });
  return { conexoes, ponte, mente, pedidos, depois, ola, passar: (ms) => t.mock.timers.tick(ms) };
}

test('entra com a chave na primeira mensagem, nunca no endereço', (t) => {
  const { conexoes: [c], ponte } = montar(t);
  assert.equal(c.endereco, 'wss://x/v1/mundo');
  c.abrir();
  assert.deepEqual(c.mandadas, [{ v: 1, tipo: 'entrar', chave: 'alan.abc' }]);
  ponte.fechar();
});

test('caiu: tenta de novo, reenvia o que não foi confirmado e mostra o que chegou no meio', (t) => {
  const { conexoes, ponte, mente, depois, ola, passar } = montar(t);
  conexoes[0].abrir();
  conexoes[0].chegar(ola([{ id: 5, quem: 'lucy', para: 'alan', texto: 'antiga' }]));
  mente.receber({ tipo: 'dito', texto: 'oi' });
  const { ref } = conexoes[0].mandadas.at(-1);
  conexoes[0].close();
  assert.equal(ponte.estado, 'caiu');
  passar(1500);
  assert.equal(conexoes.length, 2);
  conexoes[1].abrir();
  conexoes[1].chegar(ola([{ id: 5, quem: 'lucy', texto: 'antiga' }, { id: 6, quem: 'lucy', texto: 'voltou?' }]));
  assert.deepEqual(conexoes[1].mandadas.at(-1), { v: 1, tipo: 'dito', para: 'lucy', texto: 'oi', ref });
  assert.deepEqual(depois, [['lucy', 'voltou?']]);
  conexoes[1].chegar({ tipo: 'recebido', ref, ligada: true });
  conexoes[1].close();
  passar(3000);
  conexoes[2].abrir();
  conexoes[2].chegar(ola());
  assert.ok(!conexoes[2].mandadas.some((m) => m.tipo === 'dito'), 'mandou de novo o que já tinha chegado');
  ponte.fechar();
});

test('linha muda: sem resposta ao ping, liga de novo', (t) => {
  const { conexoes, ponte, ola, passar } = montar(t);
  conexoes[0].abrir();
  conexoes[0].chegar(ola());
  passar(25000);
  assert.equal(conexoes[0].mandadas.at(-1), 'ping');
  conexoes[0].chegar('pong');
  passar(25000);
  passar(10000); // desta vez ninguém respondeu
  assert.equal(ponte.estado, 'caiu');
  ponte.fechar();
});

test('aba escondida: pausa sem insistir, e volta quando pedem', (t) => {
  const { conexoes, ponte, ola, passar } = montar(t);
  conexoes[0].abrir();
  conexoes[0].chegar(ola());
  ponte.pausar();
  passar(120000);
  assert.equal(conexoes.length, 1);
  ponte.tentarJa();
  assert.equal(conexoes.length, 2);
  ponte.fechar();
});

test('chave recusada: não insiste', (t) => {
  const { conexoes, ponte, passar } = montar(t);
  conexoes[0].abrir();
  conexoes[0].chegar({ tipo: 'recusado' });
  conexoes[0].close();
  passar(120000);
  assert.deepEqual([ponte.estado, conexoes.length], ['recusada', 1]);
});

test('parar de pensar vem antes do pedido; sem resposta, para sozinho', (t) => {
  const { conexoes, ponte, mente, pedidos, ola, passar } = montar(t);
  conexoes[0].abrir();
  conexoes[0].chegar(ola());
  mente.receber({ tipo: 'dito', texto: 'oi' });
  conexoes[0].chegar({ tipo: 'recebido', ref: conexoes[0].mandadas.at(-1).ref, ligada: true });
  conexoes[0].chegar({ tipo: 'pedido', muse: 'lucy', pedido: { v: 1, tipo: 'expressao', nome: 'feliz' } });
  assert.deepEqual(pedidos.map((p) => [p.tipo, p.ativo ?? p.nome]), [['pensando', true], ['pensando', false], ['expressao', 'feliz']]);
  conexoes[0].chegar({ tipo: 'pedido', muse: 'lucy', pedido: { v: 1, tipo: 'pensando', ativo: true } });
  for (let i = 0; i < 10; i++) { passar(20000); conexoes[0].chegar('pong'); }
  assert.deepEqual([pedidos.at(-1).tipo, pedidos.at(-1).ativo], ['pensando', false]);
  conexoes[0].chegar({ tipo: 'pedido', muse: 'lucy', pedido: { v: 1, tipo: 'explodir' } });
  conexoes[0].chegar('isto não é JSON');
  assert.equal(pedidos.at(-1).tipo, 'pensando', 'pedido desconhecido passou');
  ponte.fechar();
});
