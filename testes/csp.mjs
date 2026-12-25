// Acerta no index.html o sha256 do importmap, que a política de segurança da página exige. Uso: node testes/csp.mjs [--conferir]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const arquivo = path.join(import.meta.dirname, '..', 'index.html');
const html = fs.readFileSync(arquivo, 'utf8');
const mapa = /<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1];
const certo = `sha256-${crypto.createHash('sha256').update(mapa).digest('base64')}`;
const novo = html.replace(/'sha256-[^']*'/, `'${certo}'`);
if (process.argv.includes('--conferir')) {
  if (novo !== html) throw new Error('O sha256 do importmap está velho: rode node testes/csp.mjs');
} else fs.writeFileSync(arquivo, novo);
console.log(certo);
