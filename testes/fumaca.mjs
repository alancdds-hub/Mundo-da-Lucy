// Abre a página de verdade, sem tela, e confere: sem erro, desenha, anda. Uso: cd testes && npm i && npm run teste
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const AQUI = import.meta.dirname;
const RAIZ = path.join(AQUI, '..');
const SAIDA = path.join(AQUI, 'saida');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const TELAS = { pc: [1280, 720], pe: [390, 844], deitado: [844, 390] };
const LIMITE_CHAMADAS = 150; // por quadro (docs/CONTRATOS.md)
const LIMITE_TRIANGULOS = 200000;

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
const endereco = `http://localhost:${servidor.address().port}/?teste&ponte=nenhuma`; // com a ponte, sem chave, ninguém conversa: aqui valem as falas fixas

// Chega a 2 m do primeiro Muse, conversa, confere o texto perigoso e sai.
async function conversar(pagina, nome, anotar) {
  const chegar = (metros) => pagina.evaluate((m) => {
    const { visitante, muses } = window.__mundo;
    visitante.posicao.set(muses[0].posicao.x, 0, muses[0].posicao.z + m);
  }, metros);
  const botao = pagina.locator('#botao-conversa');
  const campo = pagina.locator('#conversa input');
  const respostas = () => pagina.locator('#conversa .muse:not(.pensando)').count();
  const perigoso = '<img src=x onerror=alert(1)>';
  const onde = () => pagina.evaluate(() => {
    const { x, z } = window.__mundo.visitante.posicao;
    return `${x.toFixed(2)} ${z.toFixed(2)}`;
  });
  try {
    await pagina.waitForFunction(() => window.__mundo.muses.length, null, { timeout: 10000 });
    await chegar(2);
    await botao.waitFor({ timeout: 10000 });
    await pagina.screenshot({ path: path.join(SAIDA, `${nome}-perto.png`) });
    await botao.click();

    const parado = await onde();
    await campo.pressSequentially('wasd', { delay: 150 });
    if (await onde() !== parado) anotar('escrever "wasd" moveu o visitante');

    for (const texto of ['oi', perigoso]) {
      await pagina.waitForTimeout(900); // deixa a resposta anterior chegar
      const antes = await respostas();
      await campo.fill(texto);
      await campo.press('Enter');
      await pagina.waitForFunction((n) => document.querySelectorAll('#conversa .muse:not(.pensando)').length > n, antes, { timeout: 10000 });
    }
    const ditas = await pagina.locator('#conversa .visitante').allTextContents();
    if (!ditas.includes(perigoso)) anotar('o texto perigoso não apareceu como texto');
    if (await pagina.locator('img').count()) anotar('criou uma img a partir de texto');

    const caixa = await campo.boundingBox();
    const tela = pagina.viewportSize();
    if (!caixa || caixa.x < 0 || caixa.y < 0 || caixa.x + caixa.width > tela.width || caixa.y + caixa.height > tela.height) {
      anotar('o campo de texto ficou fora da tela');
    }
    await pagina.screenshot({ path: path.join(SAIDA, `${nome}-conversa.png`) });

    await pagina.keyboard.press('Escape');
    if (await campo.isVisible()) anotar('Esc não fechou a conversa');
    if (await pagina.evaluate(() => document.activeElement?.tagName) !== 'CANVAS') anotar('o foco não voltou ao jardim');

    await botao.click();
    await chegar(6);
    await campo.waitFor({ state: 'hidden', timeout: 5000 });
    if (await botao.isVisible()) anotar('o botão ficou na tela longe do Muse');
  } catch (erro) {
    anotar(`conversa: ${erro.message.split('\n')[0]}`);
  }
}

const navegador = await chromium.launch({
  executablePath: acharNavegador(),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});
fs.mkdirSync(SAIDA, { recursive: true });
const problemas = [];

for (const [nome, [width, height]] of Object.entries(TELAS)) {
  const toque = nome !== 'pc';
  const contexto = await navegador.newContext({ viewport: { width, height }, hasTouch: toque, isMobile: toque });
  const pagina = await contexto.newPage();
  const anotar = (texto) => problemas.push(`${nome}: ${texto}`);
  pagina.on('pageerror', (e) => anotar(e.message));
  pagina.on('console', (m) => m.type() === 'error' && anotar(m.text()));
  pagina.on('response', (r) => r.status() >= 400 && anotar(`${r.status()} ${r.url()}`));
  // As bibliotecas vêm de testes/node_modules, não da internet.
  await contexto.route('https://cdn.jsdelivr.net/npm/**', (rota) => {
    const local = new URL(rota.request().url()).pathname.replace('/npm/', '').replace(/@\d+\.\d+\.\d+\//, '/');
    rota.fulfill({ path: path.join(AQUI, 'node_modules', local), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
  });
  // Conta as chamadas de desenho e os triângulos de cada quadro.
  await pagina.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    let conta = { chamadas: 0, triangulos: 0 };
    for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = gl[f];
      gl[f] = function (...a) {
        conta.chamadas++;
        const vertices = f.startsWith('drawElements') ? a[1] : a[2];
        if (a[0] === gl.TRIANGLES) conta.triangulos += (vertices / 3) * (f.endsWith('Instanced') ? a.at(-1) : 1);
        return original.apply(this, a);
      };
    }
    const pedirQuadro = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => pedirQuadro((t) => {
      conta = { chamadas: 0, triangulos: 0 };
      f(t);
      if (conta.chamadas) window.__quadro = conta;
    });
  });

  await pagina.goto(endereco);
  await pagina.waitForFunction(() => document.getElementById('aviso').hidden && window.__quadro, null, { timeout: 30000 })
    .catch(async () => anotar(`não abriu; aviso: "${await pagina.textContent('#aviso')}"`));
  await pagina.waitForTimeout(1500);
  await pagina.screenshot({ path: path.join(SAIDA, `${nome}.png`) });
  const quadro = await pagina.evaluate(() => window.__quadro);
  console.log(nome, quadro);
  if (quadro?.chamadas > LIMITE_CHAMADAS) anotar(`${quadro.chamadas} chamadas de desenho (limite ${LIMITE_CHAMADAS})`);
  if (quadro?.triangulos > LIMITE_TRIANGULOS) anotar(`${quadro.triangulos} triângulos (limite ${LIMITE_TRIANGULOS})`);

  if (!toque && !problemas.length) {
    // Anda 2 s para a frente. A conferência vale a partir da P2.5, quando __mundo.visitante existir.
    const antes = await pagina.evaluate(() => window.__mundo?.visitante?.posicao.z);
    await pagina.keyboard.down('KeyW');
    await pagina.waitForTimeout(2000);
    await pagina.keyboard.up('KeyW');
    await pagina.screenshot({ path: path.join(SAIDA, `${nome}-andou.png`) });
    const depois = await pagina.evaluate(() => window.__mundo?.visitante?.posicao.z);
    if (antes !== undefined && !(depois < antes - 1)) anotar(`não andou: z ${antes} → ${depois}`);
  }
  if (!problemas.length) await conversar(pagina, nome, anotar);
  await contexto.close();
}

await navegador.close();
servidor.close();
if (problemas.length) {
  console.error(`FALHOU\n${problemas.join('\n')}`);
  process.exitCode = 1;
} else console.log('PASSOU. Imagens em testes/saida/');
