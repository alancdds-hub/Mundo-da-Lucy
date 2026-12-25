// Testa a troca do boneco pelo modelo, sem gravar ficha de teste. Uso: cd testes && npm i && node troca.mjs
// Antes, baixar o modelo (10,8 MB) para testes/saida/amostra.vrm; o endereço está em docs/obra/P2.8.md.
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const AQUI = import.meta.dirname;
const RAIZ = path.join(AQUI, '..');
const SAIDA = path.join(AQUI, 'saida');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };

if (!fs.existsSync(path.join(SAIDA, 'amostra.vrm'))) {
  console.error('Falta testes/saida/amostra.vrm (ver docs/obra/P2.8.md)');
  process.exit(1);
}

function acharNavegador() {
  const pastas = ['/opt/pw-browsers', path.join(os.homedir(), '.cache/ms-playwright')];
  const baixados = pastas.filter((p) => fs.existsSync(p)).flatMap((p) => fs.readdirSync(p)
    .flatMap((d) => ['chrome-linux/chrome', 'chrome-linux64/chrome'].map((c) => path.join(p, d, c))));
  const achado = [process.env.NAVEGADOR, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', ...baixados]
    .find((c) => c && fs.existsSync(c));
  if (!achado) throw new Error('Sem navegador: aponte um com NAVEGADOR=/caminho/chrome');
  return achado;
}

const amostra = fs.readFileSync(path.join(SAIDA, 'amostra.vrm'));
const ficha = JSON.parse(fs.readFileSync(path.join(RAIZ, 'muses/lucy/ficha.json')));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let caso = null; // o caso em teste diz como o servidor entrega o modelo

const servidor = http.createServer(async (pedido, resposta) => {
  const caminho = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
  if (caminho === '/muses/lucy/ficha.json') {
    resposta.writeHead(200, { 'content-type': 'application/json' });
    return resposta.end(JSON.stringify({ ...ficha, modelo: caso.modelo }));
  }
  if (caminho === '/muses/lucy/amostra.vrm') {
    resposta.writeHead(200, caso.semTamanho ? {} : { 'content-length': amostra.length });
    for (let i = 0; i < 20; i++) { // devagar, para a placa contar
      resposta.write(amostra.subarray(Math.floor((i * amostra.length) / 20), Math.floor(((i + 1) * amostra.length) / 20)));
      await espera(200);
    }
    return resposta.end();
  }
  const arquivo = path.join(RAIZ, caminho.endsWith('/') ? `${caminho}index.html` : caminho);
  fs.readFile(arquivo, (erro, dados) => {
    resposta.writeHead(erro ? 404 : 200, { 'content-type': TIPOS[path.extname(arquivo)] ?? 'application/octet-stream' });
    resposta.end(erro ? '' : dados);
  });
});
await new Promise((pronto) => servidor.listen(0, pronto));

const navegador = await chromium.launch({
  executablePath: acharNavegador(),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});
const problemas = [];
const CASOS = [
  { nome: 'com-tamanho', modelo: 'amostra.vrm', entra: true },
  { nome: 'sem-tamanho', modelo: 'amostra.vrm', semTamanho: true, entra: true },
  { nome: 'nome-errado', modelo: 'nao-existe.vrm', entra: false },
];

for (caso of CASOS) {
  const contexto = await navegador.newContext({ viewport: { width: 700, height: 900 } });
  const pagina = await contexto.newPage();
  const anotar = (texto) => problemas.push(`${caso.nome}: ${texto}`);
  const avisos = [];
  pagina.on('pageerror', (e) => anotar(e.message));
  pagina.on('console', (m) => {
    if (m.type() === 'warning' && m.text().includes('modelo não entrou')) avisos.push(m.text());
    // O 404 do arquivo errado é o próprio navegador que escreve.
    if (m.type() === 'error' && !(!caso.entra && m.text().includes('404'))) anotar(m.text());
  });
  await contexto.route('https://cdn.jsdelivr.net/npm/**', (rota) => {
    const local = new URL(rota.request().url()).pathname.replace('/npm/', '').replace(/@\d+\.\d+\.\d+\//, '/');
    rota.fulfill({ path: path.join(AQUI, 'node_modules', local), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
  });
  // Guarda tudo o que a placa escreve, com a hora.
  await pagina.addInitScript(() => {
    window.__placa = [];
    const escrever = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (texto, ...resto) {
      window.__placa.push([performance.now(), texto]);
      return escrever.call(this, texto, ...resto);
    };
  });
  await pagina.goto(`http://localhost:${servidor.address().port}/?teste&ponte=nenhuma`);
  await pagina.waitForFunction(() => window.__mundo?.muses.length, null, { timeout: 30000 });
  const antes = await pagina.evaluate(() => {
    const { muses, visitante, camera } = window.__mundo;
    const muse = muses[0];
    window.__boneco = muse.corpo;
    muse.corpo.expressao('feliz');
    visitante.posicao.set(muse.posicao.x + 0.9, 0, muse.posicao.z + 1.2); // perto, para ela olhar e a câmera enquadrar
    return muse.posicao.toArray();
  });
  const foto = (momento) => pagina.screenshot({ path: path.join(SAIDA, `troca-${caso.nome}-${momento}.png`) });
  await pagina.waitForTimeout(1500);
  await foto('antes');
  if (caso.entra) {
    await pagina.waitForFunction(() => window.__mundo.muses[0].corpo !== window.__boneco, null, { timeout: 90000 });
  } else {
    await pagina.waitForTimeout(3000);
  }
  await pagina.waitForTimeout(2000);
  await foto('depois');
  const r = await pagina.evaluate(() => {
    const { muses, cena } = window.__mundo;
    const muse = muses[0];
    return {
      trocou: muse.corpo !== window.__boneco,
      naCena: muse.corpo.raiz.parent === cena,
      velhoSaiu: muse.corpo === window.__boneco || !window.__boneco.raiz.parent,
      posicao: muse.corpo.raiz.position.toArray(),
      placa: window.__placa.filter(([, t]) => t.startsWith(muse.nome)),
    };
  });
  const textos = r.placa.map(([, t]) => t);
  console.log(caso.nome, textos.join(' | '));
  if (r.trocou !== caso.entra) anotar(`trocou = ${r.trocou}`);
  if (!r.naCena || !r.velhoSaiu) anotar('corpo errado na cena');
  if (r.posicao.some((v, i) => Math.abs(v - antes[i]) > 0.001)) anotar(`mudou de lugar: ${antes} → ${r.posicao}`);
  if (textos.at(-1) !== ficha.nome) anotar(`placa terminou em "${textos.at(-1)}"`);
  if (caso.entra && caso.semTamanho && textos.some((t) => t.includes('%'))) anotar('porcentagem sem tamanho');
  if (caso.entra && !caso.semTamanho && textos.filter((t) => t.includes('%')).length < 3) anotar('a placa não contou');
  const contagem = r.placa.filter(([, t]) => t.includes('%'));
  if (contagem.some(([h], i) => i && h - contagem[i - 1][0] < 250)) anotar('placa rápida demais');
  if (!caso.entra && !avisos.length) anotar('sem console.warn');
  await contexto.close();
}

await navegador.close();
servidor.close();
if (problemas.length) {
  console.error(`FALHOU\n${problemas.join('\n')}`);
  process.exitCode = 1;
} else console.log('PASSOU. Imagens em testes/saida/troca-*.png');
