import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { conferirFicha, carregarFichas } from '../src/personagens/fichas.js';

const boa = () => ({ versao: 1, id: 'um-2', nome: 'Ana Júlia', altura: 1.5, entrada: { x: 1, z: -2 } });

test('ficha mínima ganha os valores padrão', () => {
  const ficha = conferirFicha(boa());
  assert.equal(ficha.entrada.giro, 0);
  assert.equal(ficha.modelo, null);
  assert.deepEqual(ficha.boneco, {});
  assert.deepEqual(ficha.acessorios, []);
});

test('o erro diz o campo errado', () => {
  const casos = [
    ['versao', { versao: 2 }],
    ['id', { id: '../x' }],
    ['id', { id: 'Maiuscula' }],
    ['nome', { nome: '' }],
    ['nome', { nome: '   ' }],
    ['nome', { nome: 'a'.repeat(25) }],
    ['altura', { altura: 3 }],
    ['altura', { altura: '1.5' }],
    ['entrada', { entrada: null }],
    ['entrada', { entrada: { x: 15, z: 0 } }],
    ['entrada', { entrada: { x: 0, z: 0, giro: 'a' } }],
    ['artigo', { artigo: 'x' }],
    ['modelo', { modelo: 'a.glb' }],
    ['modelo', { modelo: '../a.vrm' }],
    ['modelo', { modelo: 'https:a.vrm' }],
  ];
  for (const [campo, troca] of casos) {
    assert.throws(() => conferirFicha({ ...boa(), ...troca }), new RegExp(`^Error: ficha .+: ${campo} inválid`), JSON.stringify(troca));
  }
  assert.throws(() => conferirFicha(null), /versao inválida/);
  assert.equal(conferirFicha({ ...boa(), modelo: 'ela.vrm' }).modelo, 'ela.vrm');
});

test('toda pasta da lista tem uma ficha válida', () => {
  const ler = (caminho) => JSON.parse(fs.readFileSync(new URL(`../muses/${caminho}`, import.meta.url)));
  for (const pasta of ler('lista.json')) assert.equal(conferirFicha(ler(`${pasta}/ficha.json`)).id, pasta);
});

test('ninguém repete nome nem nasce em cima de outra', () => {
  const ler = (caminho) => JSON.parse(fs.readFileSync(new URL(`../muses/${caminho}`, import.meta.url)));
  const fichas = ler('lista.json').map((pasta) => conferirFicha(ler(`${pasta}/ficha.json`)));
  assert.equal(new Set(fichas.map((f) => f.nome)).size, fichas.length, 'nome repetido');
  for (const a of fichas) {
    for (const b of fichas) {
      if (a !== b) assert.ok(Math.hypot(a.entrada.x - b.entrada.x, a.entrada.z - b.entrada.z) >= 1.2, `${a.id} e ${b.id} nascem juntas`);
    }
  }
});

test('uma ficha com erro não derruba as outras', async (t) => {
  const arquivos = {
    'muses/lista.json': ['ruim', 'sumida', '../fora', 'boa'],
    'muses/ruim/ficha.json': { ...boa(), altura: 9 },
    'muses/boa/ficha.json': boa(),
  };
  t.mock.method(globalThis, 'fetch', async (endereco) => {
    const achado = Object.entries(arquivos).find(([caminho]) => endereco.href.endsWith(`/${caminho}`));
    return { ok: !!achado, status: achado ? 200 : 404, json: async () => achado[1] };
  });
  const erros = t.mock.method(console, 'error', () => {});
  const lidas = await carregarFichas();
  assert.deepEqual(lidas.map((l) => l.ficha.id), ['um-2']);
  assert.ok(lidas[0].pasta.href.endsWith('/muses/boa/'));
  assert.equal(erros.mock.callCount(), 3);
});
