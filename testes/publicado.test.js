// O site do jeito que vai para o ar: o endereço da ponte no jogo e o que a política de segurança libera são o mesmo.
// Se um mudar sem o outro, o navegador recusa a ligação calado e o jardim fica sem a Lucy de verdade.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PONTE } from '../src/config.js';

const html = fs.readFileSync(path.join(import.meta.dirname, '../index.html'), 'utf8');
const politica = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
const liberados = /connect-src ([^;]+)/.exec(politica)[1].split(' ');

test('a página só pode falar com ela mesma e com a ponte', () => {
  const deFora = PONTE ? [PONTE, PONTE.replace('https:', 'wss:')] : [];
  assert.deepEqual(liberados, ["'self'", 'blob:', 'data:', ...deFora]);
});

test('o endereço da ponte é https, sem caminho, barra no fim nem chave', () => {
  if (PONTE === null) return;
  assert.equal(new URL(PONTE).origin, PONTE);
  assert.match(PONTE, /^https:/);
});
