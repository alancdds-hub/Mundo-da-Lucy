// Testa o corpo .vrm com o modelo de exemplo dentro da página de verdade. Uso: cd testes && npm i && node vrm.mjs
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

const servidor = http.createServer((pedido, resposta) => {
  const caminho = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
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
const contexto = await navegador.newContext({ viewport: { width: 700, height: 900 } });
const pagina = await contexto.newPage();
const pedidos = [];
pagina.on('request', (r) => pedidos.push(r.url()));
pagina.on('pageerror', (e) => problemas.push(e.message));
pagina.on('console', (m) => m.type() === 'error' && problemas.push(m.text()));
pagina.on('response', (r) => r.status() >= 400 && problemas.push(`${r.status()} ${r.url()}`));
await contexto.route('https://cdn.jsdelivr.net/npm/**', (rota) => {
  const local = new URL(rota.request().url()).pathname.replace('/npm/', '').replace(/@\d+\.\d+\.\d+\//, '/');
  rota.fulfill({ path: path.join(AQUI, 'node_modules', local), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
});

await pagina.goto(`http://localhost:${servidor.address().port}/?teste&ponte=nenhuma`);
await pagina.waitForFunction(() => document.getElementById('aviso').hidden && window.__mundo?.muses.length, null, { timeout: 30000 });
if (pedidos.some((u) => u.includes('three-vrm') || u.includes('corpo-vrm'))) problemas.push('a página normal baixou a biblioteca de VRM');

const medidas = await pagina.evaluate(async () => {
  const THREE = await import('three');
  const { criarCorpoVrm } = await import('/src/personagens/corpo-vrm.js');
  const { criarBoneco } = await import('/src/personagens/boneco.js');
  const { vestir } = await import('/src/personagens/corpo.js');
  const { renderizador, cena, camera } = window.__mundo;
  renderizador.setAnimationLoop(null); // daqui em diante o teste dá os passos

  const ficha = await (await fetch('/muses/lucy/ficha.json')).json();
  const corpo = await criarCorpoVrm({ url: '/testes/saida/amostra.vrm', altura: ficha.altura });
  const pes = new THREE.Box3().setFromObject(corpo.raiz).min.y; // antes dos acessórios
  corpo.raiz.position.set(3.8, 0, 2);
  corpo.assentar();
  cena.add(corpo.raiz);

  const cabeca = new THREE.Group();
  cabeca.position.set(0, 0.07, 0.01); // centroCabeca
  cabeca.scale.setScalar(0.115); // raioCabeca
  corpo.apoios.cabeca.add(cabeca);
  const acessorios = ficha.acessorios.map((a) => (a.apoio === 'cintura' ? { ...a, posicao: [0, 0.06, 0.13], escala: 0.2 } : a));
  vestir({ apoios: { cabeca, cintura: corpo.apoios.cintura } }, { acessorios }, 'vrm');

  window.__foto = (segundos, distancia, alvoY, angulo = 0) => {
    for (let i = 0; i < Math.round(segundos * 30); i++) corpo.atualizar(1 / 30);
    const { x, z } = corpo.raiz.position;
    camera.position.set(x + Math.sin(angulo) * distancia, alvoY + 0.15, z + Math.cos(angulo) * distancia);
    camera.lookAt(x, alvoY, z);
    camera.fov = 40;
    camera.updateProjectionMatrix();
    renderizador.render(cena, camera);
  };
  window.__corpo = corpo;

  const boneco = criarBoneco();
  const chaves = (o) => Object.keys(o).sort().join(' ');
  return { pes, boneco: chaves(boneco), vrm: chaves(corpo) };
});
console.log(`pés em y = ${medidas.pes.toFixed(3)} m`);
if (Math.abs(medidas.pes) > 0.03) problemas.push('o modelo não está com os pés no chão');
if (medidas.boneco !== medidas.vrm) problemas.push(`chaves diferentes:\n boneco: ${medidas.boneco}\n vrm: ${medidas.vrm}`);

async function foto(nome, ...argumentos) {
  await pagina.evaluate((a) => window.__foto(...a), argumentos);
  await pagina.screenshot({ path: path.join(SAIDA, `vrm-${nome}.png`) });
}
await foto('parado', 2, 3, 0.8);
await foto('rosto', 0, 0.9, 1.35);
await pagina.evaluate(() => { window.__corpo.gesto('acenar'); window.__corpo.expressao('feliz'); });
await foto('acenando', 0.6, 3, 0.8);
await foto('feliz', 0, 0.9, 1.35);
await pagina.evaluate(() => { window.__corpo.expressao('neutra'); window.__corpo.andar(3); });
await foto('andando', 2.4, 3, 0.8, Math.PI / 3);
await pagina.evaluate(() => window.__corpo.andar(0));
await foto('costas', 2, 3, 0.8, Math.PI);
await foto('lado', 0, 3, 0.8, Math.PI / 2);

await navegador.close();
servidor.close();
if (problemas.length) {
  console.error(`FALHOU\n${problemas.join('\n')}`);
  process.exitCode = 1;
} else console.log('PASSOU. Imagens em testes/saida/vrm-*.png');
