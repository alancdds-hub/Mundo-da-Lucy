// Duas Muses no mesmo jardim, com uma Muse de teste que não vai para o repositório.
// Uso: cd servidor && npm i && cd ../testes && npm i && node duas.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ligarPonte, CHAVES } from './ponte-local.mjs';
import { abrirNavegador, servirSite, prepararPagina, SAIDA } from './pagina.mjs';

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const lucy = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../muses/lucy/ficha.json')));
const teste = {
  versao: 1, id: 'teste', nome: 'Bia', altura: 1.45, entrada: { x: 4.2, z: 2.4, giro: -0.4 }, modelo: null,
  boneco: { pele: '#e8b48f', cabelo: '#3a2f4d', roupa: '#6fb7e8', detalhe: '#fdfaf4', sapato: '#444466', olhos: '#2d4a6b', saia: true },
  acessorios: [{ tipo: 'laco', apoio: 'cabeca', cor: '#6fb7e8', posicao: [0, 1.05, 0.3] }],
  mente: { tipo: 'ligada' },
};
const TESTE = `teste.${'m3n4p5q6'.repeat(4)}`;
const ponte = await ligarPonte({ TESTE_RAPIDO: '1', MUSE_TESTE: TESTE });
const site = await servirSite({
  ligacao: ponte.endereco,
  arquivos: { '/muses/lista.json': ['lucy', 'teste'], '/muses/lucy/ficha.json': lucy, '/muses/teste/ficha.json': teste },
});
const navegador = await abrirNavegador();
const problemas = [];
const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const pagina = await prepararPagina(contexto, (texto) => problemas.push(texto));
await pagina.goto(`${site.endereco}/?teste&ponte=${ponte.endereco}#chave=${CHAVES.alan}`);
await pagina.waitForFunction(() => window.__mundo?.muses.length === 2, null, { timeout: 30000 });

async function turno(chave, corpo = {}) {
  const r = await fetch(`${ponte.endereco}/v1/turno`, { method: 'POST', headers: { authorization: `Bearer ${chave}` }, body: JSON.stringify(corpo) });
  return r.json();
}
// As contas abaixo partem daqui. Quem põe as Muses no lugar é a ponte, onde o corpo delas vive.
const LUGARES = [[CHAVES.lucy, { x: 2.5, z: 2 }], [TESTE, { x: 4.2, z: 2.4 }]];
for (const [chave, ir] of LUGARES) await turno(chave, { plano: [{ ir, ritmo: 'correndo' }, { virar: 1 }], espera: 0 });
while (!(await Promise.all(LUGARES.map(([chave]) => turno(chave, { espera: 0 })))).every((r) => r.corpo.fazendo === null)) await espera(200);
await espera(500);
const por = (x, z) => pagina.evaluate(([x, z]) => window.__mundo.visitante.posicao.set(x, 0, z), [x, z]);
const texto = (id) => pagina.locator(id).textContent();
const foto = (nome) => pagina.screenshot({ path: path.join(SAIDA, `duas-${nome}.png`) });

const CASOS = {
  async 'o botão não fica trocando de dona a cada passo'() {
    const meio = [(2.5 + 4.2) / 2, 3.6];
    await por(meio[0] - 0.4, meio[1]);
    await pagina.locator('#botao-conversa').waitFor();
    assert.match(await texto('#botao-conversa'), /Lucy/);
    for (const dx of [0.1, -0.1, 0.15, -0.05]) {
      await por(meio[0] + dx, meio[1]);
      await espera(150);
      assert.match(await texto('#botao-conversa'), /Lucy/);
    }
    await por(4.4, 3.4);
    await espera(200);
    assert.match(await texto('#botao-conversa'), /Bia/);
  },

  async 'tocar numa Muse escolhe com quem falar'() {
    await por(3.35, 4.2);
    await espera(1500);
    const onde = (i) => pagina.evaluate((i) => {
      const { muses, camera } = window.__mundo;
      const p = muses[i].posicao.clone().setY(0.8).project(camera);
      return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight };
    }, i);
    for (const [i, nome] of [[0, /Lucy/], [1, /Bia/], [0, /Lucy/]]) {
      const { x, y } = await onde(i);
      await pagina.touchscreen.tap(x, y);
      await espera(250);
      assert.match(await texto('#botao-conversa'), nome);
      assert.match(await texto('#botao-chamar'), nome);
    }
  },

  async 'as duas falam ao mesmo tempo e os balões não se cobrem'() {
    await Promise.all([
      turno(CHAVES.lucy, { falar: 'Oi, Alan! Que bom que você veio ver a gente hoje!', espera: 0 }),
      turno(TESTE, { falar: 'Oi! Eu também estou aqui, viu? Vem conversar!', espera: 0 }),
    ]);
    await espera(700);
    const caixas = await pagina.locator('.balao.visivel').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().toJSON()));
    await foto('baloes');
    assert.equal(caixas.length, 2);
    const [a, b] = caixas;
    assert.ok(a.bottom <= b.top + 1 || b.bottom <= a.top + 1 || a.right <= b.left + 1 || b.right <= a.left + 1, JSON.stringify(caixas));
  },

  async 'uma fala com a outra: viram uma para a outra e aparece nas duas conversas'() {
    await turno(CHAVES.lucy, { falar: 'Bia, olha quem chegou!', para: 'teste', espera: 0 });
    await espera(900);
    const angulo = await pagina.evaluate(() => {
      const [l, b] = window.__mundo.muses;
      const certo = Math.atan2(b.posicao.x - l.posicao.x, b.posicao.z - l.posicao.z);
      return Math.abs(Math.atan2(Math.sin(l.corpo.raiz.rotation.y - certo), Math.cos(l.corpo.raiz.rotation.y - certo)));
    });
    assert.ok(angulo < 0.1, `ficou a ${angulo} rad`);
    for (const i of [1, 0]) {
      await pagina.evaluate((i) => { const m = window.__mundo.muses[i]; window.__mundo.visitante.posicao.set(m.posicao.x + (i ? 0.8 : -0.8), 0, m.posicao.z + 1.2); }, i);
      const { x, y } = await pagina.evaluate((i) => {
        const p = window.__mundo.muses[i].posicao.clone().setY(1).project(window.__mundo.camera);
        return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight };
      }, i);
      await pagina.touchscreen.tap(x, y);
      await espera(400);
      await pagina.locator('#botao-conversa').click();
      await pagina.locator('#conversa .muse', { hasText: 'Lucy para Bia: Bia, olha quem chegou!' }).waitFor({ timeout: 3000 });
      if (!i) await foto('conversa');
      await pagina.keyboard.press('Escape');
      await espera(300);
    }
  },

  async 'as duas vão para o mesmo lugar e ficam lado a lado'() {
    await por(-4, 9);
    await Promise.all([turno(CHAVES.lucy, { ir: 'casa', espera: 0 }), turno(TESTE, { ir: 'casa', espera: 0 })]);
    await espera(1000); // começaram a andar
    await pagina.waitForFunction(() => window.__mundo.muses.every((m) => m.estado === 'parado'), null, { timeout: 25000, polling: 500 });
    await espera(300);
    const d = await pagina.evaluate(() => { const [a, b] = window.__mundo.muses; return [a.posicao.distanceTo(b.posicao), a.posicao.z, b.posicao.z]; });
    console.log('       distância entre elas e z de cada uma:', d.map((n) => n.toFixed(2)).join(' '));
    assert.ok(d[0] > 0.75 && d[0] < 2.6 && d[1] < -4 && d[2] < -4, d.join());
  },

  async 'cabe no orçamento de desenho'() {
    await por(3.3, 6);
    await espera(500);
    const calls = await pagina.evaluate(() => window.__mundo.renderizador.info.render.calls);
    console.log('       desenhos por quadro:', calls);
    assert.ok(calls <= 150, String(calls));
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
    await foto(`falhou-${falhas}`);
  }
}
if (problemas.length) console.log(`FALHOU erros na página:\n${problemas.join('\n')}`);
await navegador.close();
site.fechar();
ponte.desligar();
const passou = !falhas && !problemas.length;
console.log(passou ? 'PASSOU. Imagens em testes/saida/duas-*.png' : 'FALHOU');
process.exit(passou ? 0 : 1);
