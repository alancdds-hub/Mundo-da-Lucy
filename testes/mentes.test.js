import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { limparPedido, mensagem } from '../src/mentes/mensagens.js';
import { criarMenteFalas } from '../src/mentes/falas.js';

test('pedido inválido vira null', () => {
  for (const m of [
    null, 'oi', {}, { v: 2, tipo: 'falar', texto: 'oi' }, { v: 1, tipo: 'constructor' },
    { v: 1, tipo: 'falar', texto: '   ' }, { v: 1, tipo: 'falar', texto: 5 },
    { v: 1, tipo: 'ir', x: NaN, z: 2 }, { v: 1, tipo: 'ir', x: '1', z: 2 },
  ]) assert.equal(limparPedido(m), null, JSON.stringify(m));
});

test('pedido válido sai limpo', () => {
  assert.deepEqual(limparPedido({ v: 1, tipo: 'ir', x: 1, z: 2, extra: 9 }), { v: 1, tipo: 'ir', x: 1, z: 2 });
  assert.equal(limparPedido({ v: 1, tipo: 'falar', texto: 'x'.repeat(1900) }).texto.length, 1000);
  assert.equal(limparPedido({ v: 1, tipo: 'falar', texto: 'a\nb\u202ec\u2028d' }).texto, 'a b c d');
});

const dados = {
  demora: 0,
  cumprimento: { frases: ['Oi!', 'Olá!'], gesto: 'acenar' },
  naoEntendi: { frases: ['Hmm?'] },
  assuntos: [
    { id: 'oi', palavras: ['oi', 'olá'], frases: ['Oi, oi!'] },
    { id: 'nome', palavras: ['seu nome', 'quem é você'], frases: ['Sou a Lucy.'] },
  ],
};

async function conversar(aviso) {
  const pedidos = [];
  criarMenteFalas(dados, (m) => pedidos.push(m)).receber(aviso);
  await new Promise((pronto) => setTimeout(pronto, 10));
  for (const m of pedidos) assert.ok(limparPedido(m), 'a mente mandou pedido inválido');
  return pedidos;
}
const fala = async (texto) => (await conversar(mensagem('dito', { texto }))).find((m) => m.tipo === 'falar').texto;

test('acha o assunto sem ligar para acento e maiúscula; o mais específico ganha', async () => {
  assert.equal(await fala('OLÁ, qual é o SEU NOME?'), 'Sou a Lucy.');
  assert.equal(await fala('ola!'), 'Oi, oi!');
  assert.equal(await fala('que coisa'), 'Hmm?'); // "oi" dentro de "coisa" não conta
});

test('chegar perto: pensa, acena e fala', async () => {
  const tipos = (await conversar(mensagem('perto'))).map((m) => m.tipo);
  assert.deepEqual(tipos, ['pensando', 'pensando', 'gesto', 'falar']);
});

const ler = (arquivo) => JSON.parse(fs.readFileSync(new URL(`../muses/${arquivo}`, import.meta.url)));
const EXPRESSOES = ['neutra', 'feliz', 'triste', 'surpresa', 'pensando', 'brava'];
const GESTOS = ['acenar', 'dancar', 'pular'];

test('toda Muse que usa falas fixas tem falas válidas', () => {
  for (const pasta of ler('lista.json')) {
    const { mente } = ler(`${pasta}/ficha.json`);
    if (mente?.tipo === 'ligada' && mente.reserva !== 'falas') continue; // só a Muse de verdade fala por ela
    const falas = ler(`${pasta}/falas.json`);
    assert.ok(falas.assuntos.length >= 20);
    assert.equal(new Set(falas.assuntos.map((a) => a.id)).size, falas.assuntos.length, 'id repetido');
    for (const a of falas.assuntos) assert.ok(a.id && a.palavras.length, `assunto sem id ou palavras: ${a.id}`);
    for (const grupo of [falas.cumprimento, falas.despedida, falas.naoEntendi, ...falas.assuntos]) {
      assert.ok(grupo.frases.length >= 1 && grupo.frases.length <= 3, `frases demais ou de menos: ${grupo.id}`);
      for (const frase of grupo.frases) assert.ok(frase && frase.length <= 140, `frase longa: ${frase}`);
      if (grupo.expressao) assert.ok(EXPRESSOES.includes(grupo.expressao), grupo.expressao);
      if (grupo.gesto) assert.ok(GESTOS.includes(grupo.gesto), grupo.gesto);
    }
  }
});

test('perguntas comuns caem no assunto certo', async () => {
  const falas = ler('lucy/falas.json');
  const perguntas = [
    ['Oi!', 'oi'],
    ['Qual é o seu nome?', 'nome'],
    ['Oi, tudo bem com você?', 'como-vai'],
    ['O que tem nesse jardim?', 'jardim'],
    ['Que fonte bonita!', 'elogio'],
    ['Você gosta de flores?', 'flores'],
    ['Como está o tempo hoje?', 'tempo'],
    ['Me conta uma piada', 'piada'],
    ['Você é uma IA?', 'ia'],
    ['O que você sabe fazer?', 'sabe-fazer'],
    ['Gostei do seu vestido', 'vestido'],
    ['Quem é a Aiko?', 'aiko'],
    ['Tchau, até amanhã', 'tchau'],
  ];
  for (const [texto, id] of perguntas) {
    const pedidos = [];
    criarMenteFalas({ ...falas, demora: 0 }, (m) => pedidos.push(m)).receber(mensagem('dito', { texto }));
    await new Promise((pronto) => setTimeout(pronto, 5));
    const dita = pedidos.find((m) => m.tipo === 'falar').texto;
    const achado = falas.assuntos.find((a) => a.frases.includes(dita))?.id;
    assert.equal(achado, id, texto);
  }
});
