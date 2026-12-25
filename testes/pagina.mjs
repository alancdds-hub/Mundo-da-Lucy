// O que os testes de página repetem: achar o navegador, servir o site e usar as bibliotecas de node_modules.
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const AQUI = import.meta.dirname;
const RAIZ = path.join(AQUI, '..');
export const SAIDA = path.join(AQUI, 'saida');
fs.mkdirSync(SAIDA, { recursive: true });
const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
};

export async function abrirNavegador() {
  const pastas = ['/opt/pw-browsers', path.join(os.homedir(), '.cache/ms-playwright')];
  const baixados = pastas.filter((p) => fs.existsSync(p)).flatMap((p) => fs.readdirSync(p)
    .flatMap((d) => ['chrome-linux/chrome', 'chrome-linux64/chrome'].map((c) => path.join(p, d, c))));
  const achado = [process.env.NAVEGADOR, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', ...baixados]
    .find((c) => c && fs.existsSync(c));
  if (!achado) throw new Error('Sem navegador: aponte um com NAVEGADOR=/caminho/chrome');
  return chromium.launch({ executablePath: achado, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
}

// arquivos: respostas de mentira, { '/muses/lista.json': [...] }, para testar sem gravar.
export async function servirSite(arquivos = {}) {
  const servidor = http.createServer((pedido, resposta) => {
    const caminho = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
    if (Object.hasOwn(arquivos, caminho)) {
      resposta.writeHead(200, { 'content-type': 'application/json' });
      return resposta.end(JSON.stringify(arquivos[caminho]));
    }
    const arquivo = path.join(RAIZ, caminho.endsWith('/') ? `${caminho}index.html` : caminho);
    fs.readFile(arquivo, (erro, dados) => {
      resposta.writeHead(erro ? 404 : 200, { 'content-type': TIPOS[path.extname(arquivo)] ?? 'application/octet-stream' });
      resposta.end(erro ? '' : dados);
    });
  });
  await new Promise((pronto) => servidor.listen(0, pronto));
  return { endereco: `http://localhost:${servidor.address().port}`, fechar: () => servidor.close() };
}

// Página que anota os erros e não vai à internet buscar o Three.js.
export async function prepararPagina(contexto, anotar) {
  await contexto.route('https://cdn.jsdelivr.net/npm/**', (rota) => {
    const local = new URL(rota.request().url()).pathname.replace('/npm/', '').replace(/@\d+\.\d+\.\d+\//, '/');
    rota.fulfill({ path: path.join(AQUI, 'node_modules', local), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
  });
  const pagina = await contexto.newPage();
  pagina.on('pageerror', (e) => anotar(e.message));
  pagina.on('console', (m) => m.type() === 'error' && anotar(m.text()));
  return pagina;
}
