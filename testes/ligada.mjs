// O caminho inteiro, de verdade: o jardim num navegador, a cabine da Muse em outro e a ponte no meio.
// Uso: cd servidor && npm i && cd ../testes && npm i && node ligada.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { ligarPonte, CHAVES } from './ponte-local.mjs';
import { abrirNavegador, servirSite, prepararPagina, SAIDA } from './pagina.mjs';
import { PONTE } from '../src/config.js';

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ponte = await ligarPonte({ TESTE_RAPIDO: '1' });
const site = await servirSite({ ligacao: ponte.endereco });
const navegador = await abrirNavegador();
const problemas = [];

async function abrirJardim(chave, tela = { width: 390, height: 844 }) {
  const contexto = await navegador.newContext({ viewport: tela, hasTouch: true, isMobile: true });
  const pagina = await prepararPagina(contexto, (texto) => problemas.push(texto));
  await pagina.goto(`${site.endereco}/?teste&ponte=${ponte.endereco}${chave ? `#chave=${chave}` : ''}`);
  await pagina.waitForFunction(() => window.__mundo?.muses.length, null, { timeout: 30000 });
  return pagina;
}
const chegarPerto = (pagina) => pagina.evaluate(() => {
  const { visitante, muses } = window.__mundo;
  visitante.posicao.set(muses[0].posicao.x + 0.6, 0, muses[0].posicao.z + 2);
});
const foto = (pagina, nome) => pagina.screenshot({ path: path.join(SAIDA, `ligada-${nome}.png`) });

const CASOS = {
  async 'visita sem chave passeia, mas não conversa; ninguém fala no lugar da Muse'() {
    const p = await abrirJardim();
    await chegarPerto(p);
    await espera(1200);
    assert.equal(await p.locator('#botao-conversa').isVisible(), false);
    assert.equal(await p.locator('.balao').count(), 0);
    assert.equal(await p.locator('#botao-ligacao').textContent(), '🔑');
    await p.context().close();
  },

  async 'chave errada é esquecida e a janela abre pedindo outra'() {
    const p = await abrirJardim('alan.errada');
    await p.locator('#ligacao').waitFor({ timeout: 5000 });
    assert.match(await p.locator('#ligacao p').first().textContent(), /não abriu/);
    assert.equal(await p.evaluate(() => localStorage.getItem('mundo-da-lucy-chave')), null);
    await p.context().close();
  },

  async 'link público com ?ponte= é ignorado'() {
    // Fora de "localhost", a página faz como a publicada: só liga na ponte do jogo, nunca no endereço que veio no link.
    const contexto = await navegador.newContext();
    const p = await prepararPagina(contexto, (texto) => problemas.push(texto));
    const ligacoes = [];
    await p.routeWebSocket(/.*/, (ws) => { ligacoes.push(ws.url()); }); // atende aqui mesmo: nada chega à ponte publicada
    p.on('request', (r) => r.url().startsWith(ponte.endereco) && ligacoes.push(r.url()));
    await p.goto(`${site.endereco.replace('localhost', '127.0.0.1')}/?teste&ponte=${ponte.endereco}#chave=${CHAVES.alan}`);
    await p.waitForFunction(() => window.__mundo?.muses.length, null, { timeout: 30000 });
    await espera(1000);
    assert.deepEqual(ligacoes, PONTE ? [`${PONTE.replace('https', 'wss')}/v1/mundo`] : []);
    await contexto.close();
  },

  async 'recado, resposta pela cabine e lembranças guardadas'() {
    const jardim = await abrirJardim(CHAVES.alan);
    assert.ok(!jardim.url().includes('chave'), 'a chave ficou na barra de endereço');
    await chegarPerto(jardim);
    const botao = jardim.locator('#botao-conversa');
    await botao.waitFor();
    assert.match(await botao.textContent(), /Recado/);
    await botao.click();
    const campo = jardim.locator('#conversa input');
    await campo.fill('Oi Lucy, cheguei! <img src=x onerror=alert(1)>');
    await campo.press('Enter');
    await espera(500);
    assert.equal(await jardim.locator('#conversa .muse:not(.pensando)').count(), 0, 'alguém respondeu no lugar dela');

    const cabine = await (await navegador.newContext({ viewport: { width: 900, height: 900 } })).newPage();
    cabine.on('pageerror', (e) => problemas.push(`cabine: ${e.message}`));
    await cabine.goto(`${ponte.endereco}/#chave=${CHAVES.lucy}`);
    await cabine.waitForFunction(() => document.title.startsWith('● Nova fala'), null, { timeout: 8000 });
    assert.equal(await cabine.locator('img').count(), 0);
    await foto(jardim, 'pensando');
    await cabine.fill('#fala', 'Oi, Alan! Vi o seu recado! 🎀');
    await cabine.selectOption('#expressao', 'feliz');
    await cabine.selectOption('#gesto', 'acenar');
    await cabine.click('#resposta button');
    await jardim.locator('#conversa .muse:not(.pensando)', { hasText: 'Vi o seu recado' }).waitFor({ timeout: 5000 });
    await espera(500);
    await foto(jardim, 'resposta');

    // Fechou a conversa e ela foi embora: a fala aparece no alto, com o nome.
    await jardim.keyboard.press('Escape');
    await jardim.evaluate(() => window.__mundo.visitante.posicao.set(-12, 0, 12));
    await espera(1200);
    await cabine.fill('#fala', 'Ei, volta aqui!');
    await cabine.selectOption('#ir', 'visita');
    await cabine.click('#resposta button');
    await jardim.locator('.balao.visivel', { hasText: 'volta aqui' }).waitFor({ timeout: 5000 });
    await espera(600);
    await foto(jardim, 'de-longe');
    assert.equal(await jardim.evaluate(() => window.__mundo.muses[0].estado), 'andando');

    // O que ele faz também vira lembrança.
    await chegarPerto(jardim);
    await espera(400);
    await jardim.locator('#botao-dancar').click();
    await jardim.evaluate(() => window.__mundo.visitante.posicao.set(-6, 0, 6));
    await jardim.locator('#botao-chamar').click();
    await espera(300);
    await jardim.context().close(); // o Alan saiu
    await cabine.locator('#guardar').waitFor({ timeout: 9000 });
    const texto = await cabine.locator('#lembrancas').textContent();
    assert.match(texto, /Alan disse a você: “Oi Lucy, cheguei!/);
    assert.match(texto, /Você disse a Alan: “Ei, volta aqui!”/);
    assert.match(texto, /Alan dançou com você/);
    assert.match(texto, /Alan chamou você para perto/);
    await cabine.click('#guardei');
    await cabine.locator('#guardar').waitFor({ state: 'hidden' });
    await cabine.context().close();
  },

  async 'quem volta encontra a conversa de antes'() {
    const p = await abrirJardim(CHAVES.alan);
    await chegarPerto(p);
    await p.locator('#botao-conversa').click();
    await p.locator('#conversa .muse', { hasText: 'Vi o seu recado' }).waitFor({ timeout: 5000 });
    await p.locator('#conversa .visitante', { hasText: 'cheguei' }).waitFor();
    await p.keyboard.press('Escape');
    await p.locator('#botao-ligacao').click();
    await espera(400);
    assert.match(await p.locator('#ligacao li').first().textContent(), /Lucy/);
    await foto(p, 'janela');
    await p.context().close();
  },

  async 'fala com código aparece como texto no jardim e no diário copiado'() {
    const maldosa = '<img src=x onerror=alert(1)>';
    const jardim = await abrirJardim(CHAVES.alan);
    await jardim.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: site.endereco });
    jardim.on('dialog', (d) => { problemas.push('a fala virou código'); d.dismiss(); });
    await chegarPerto(jardim);
    await jardim.locator('#botao-conversa').click();
    await fetch(`${ponte.endereco}/v1/turno`, {
      method: 'POST', headers: { authorization: `Bearer ${CHAVES.lucy}` }, body: JSON.stringify({ falar: maldosa, para: 'alan', espera: 0 }),
    });
    await jardim.locator('#conversa .muse', { hasText: maldosa }).waitFor({ timeout: 5000 });
    await jardim.locator('.balao', { hasText: maldosa }).waitFor({ state: 'attached' });
    assert.equal(await jardim.locator('img').count(), 0);
    await jardim.keyboard.press('Escape');
    await jardim.locator('#botao-ligacao').click();
    await jardim.getByRole('button', { name: /Copiar o diário/ }).click();
    await espera(800);
    assert.ok((await jardim.evaluate(() => navigator.clipboard.readText())).includes(`“${maldosa}”`));
    await jardim.context().close();
  },
};

let falhas = 0;
for (const [nome, caso] of Object.entries(CASOS)) {
  try {
    await caso();
    console.log(`ok     ${nome}`);
  } catch (erro) {
    falhas++;
    console.log(`FALHOU ${nome}\n       ${erro.stack.split('\n').slice(0, 4).join('\n       ')}`);
  }
}
if (problemas.length) console.log(`FALHOU erros na página:\n${problemas.join('\n')}`);
await navegador.close();
site.fechar();
ponte.desligar();
const passou = !falhas && !problemas.length;
console.log(passou ? 'PASSOU. Imagens em testes/saida/ligada-*.png' : 'FALHOU');
process.exit(passou ? 0 : 1);
