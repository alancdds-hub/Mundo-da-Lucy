// O corpo que vive na ponte, visto de verdade: a planta bate com o jardim e a tela acompanha o que a Muse decide.
// Uso: cd servidor && npm i && cd ../testes && npm i && node corpo.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { ligarPonte, CHAVES } from './ponte-local.mjs';
import { abrirNavegador, servirSite, prepararPagina, SAIDA } from './pagina.mjs';
import { PLANTA } from '../src/mundo/planta.js';

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ponte = await ligarPonte();
const site = await servirSite({ ligacao: ponte.endereco });
const navegador = await abrirNavegador();
const problemas = [];

// O computador da Muse: só sabe o que a ponte responde.
async function turno(corpo) {
  const r = await fetch(`${ponte.endereco}/v1/turno`, { method: 'POST', headers: { authorization: `Bearer ${CHAVES.lucy}` }, body: JSON.stringify(corpo) });
  assert.equal(r.status, 200);
  return r.json();
}
// Manda o plano e só volta quando o corpo terminar; uma novidade no meio devolve a chamada antes, e ela chama de novo.
async function viver(plano) {
  const aconteceu = [];
  let r = await turno({ plano, espera: 50 });
  for (;;) {
    aconteceu.push(...r.aconteceu ?? []);
    if (!r.corpo.fazendo) return { corpo: r.corpo, aconteceu };
    r = await turno({ antes: true, espera: 50 });
  }
}
async function abrirJardim() {
  const contexto = await navegador.newContext({ viewport: { width: 700, height: 500 } });
  const pagina = await prepararPagina(contexto, (texto) => problemas.push(texto));
  await pagina.goto(`${site.endereco}/?teste&ponte=${ponte.endereco}#chave=${CHAVES.alan}`);
  await pagina.waitForFunction(() => window.__mundo?.muses.length, null, { timeout: 30000 });
  return pagina;
}
const lucyEm = (p) => p.evaluate(() => { const { x, z } = window.__mundo.muses[0].corpo.raiz.position; return { x, z }; });
const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const foto = (p, nome) => p.screenshot({ path: path.join(SAIDA, `corpo-${nome}.png`) });

const CASOS = {
  async 'a planta da ponte é a do jardim'() {
    const p = await abrirJardim();
    const jardim = await p.evaluate(async () => {
      const [{ montarCenario }, THREE] = await Promise.all([import('./src/mundo/cenario.js'), import('three')]);
      const { limite, colisores, lugares } = montarCenario(new THREE.Scene());
      return { limite, colisores, lugares };
    });
    const arredondar = (o) => JSON.parse(JSON.stringify(o), (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v));
    assert.deepEqual(arredondar(jardim), arredondar(PLANTA), 'mudou o cenário? mude src/mundo/planta.js');
    await p.context().close();
  },

  async 'ela anda com o jardim fechado; quem abre a encontra onde parou'() {
    const { corpo } = await viver([{ ir: 'arvore', ritmo: 'correndo' }, { gesto: 'pular' }]);
    const p = await abrirJardim();
    await espera(800);
    assert.ok(longe(await lucyEm(p), corpo) < 0.1, `${JSON.stringify(await lucyEm(p))} e ${JSON.stringify(corpo)}`);
    await foto(p, 'encontrada');
    await p.context().close();
  },

  async 'da ordem ao primeiro passo na tela, menos de meio segundo; a tela acompanha até o fim'() {
    const p = await abrirJardim();
    await espera(800);
    const antes = await lucyEm(p);
    const mexeu = p.waitForFunction(({ x, z }) => {
      const { position } = window.__mundo.muses[0].corpo.raiz;
      return Math.hypot(position.x - x, position.z - z) > 0.05;
    }, antes, { polling: 'raf', timeout: 5000 });
    await espera(100);
    const saiu = Date.now();
    const plano = viver([{ ir: 'alan', ritmo: 'correndo' }, { gesto: 'acenar' }]);
    await mexeu;
    const demora = Date.now() - saiu;
    console.log(`       ${demora} ms até o primeiro passo`);
    assert.ok(demora < 500, `${demora} ms`);
    const { corpo, aconteceu } = await plano;
    assert.deepEqual(aconteceu, ['Você chegou: alan.', 'Plano terminado.']);
    await espera(400);
    assert.ok(longe(await lucyEm(p), corpo) < 0.1);
    const alan = await p.evaluate(() => { const { x, z } = window.__mundo.visitante.posicao; return { x, z }; });
    assert.ok(longe(corpo, alan) < 1.4, `parou a ${longe(corpo, alan)} m`);
    await foto(p, 'chegou');
    await p.context().close();
  },

  async 'pega-pega: ele corre em volta da fonte, e ela alcança'() {
    const p = await abrirJardim();
    await espera(800);
    await p.evaluate(() => {
      const { visitante } = window.__mundo;
      let a = Math.atan2(visitante.posicao.x, visitante.posicao.z);
      let antes = performance.now();
      setInterval(() => {
        const agora = performance.now();
        a += (0.5 * (agora - antes)) / 1000;
        antes = agora;
        visitante.posicao.set(Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6);
      }, 30);
    });
    const { aconteceu } = await viver([{ falar: 'Vou te pegar!' }, { seguir: 'alan', por: 12 }]);
    assert.deepEqual(aconteceu, ['Você alcançou: alan.', 'Plano terminado.']);
    await foto(p, 'pega-pega');
    await p.context().close();
  },

  async 'um programa na linha, sem página nenhuma da Muse, vê, anda e reage; da causa à tela em até 0,3 s'() {
    const ws = new WebSocket(`${ponte.endereco.replace('http', 'ws')}/v1/corpo`);
    const chegou = [];
    ws.onmessage = (e) => chegou.push(JSON.parse(e.data));
    await new Promise((r) => { ws.onopen = r; });
    const ate = async (serve, prazo = 40000) => {
      for (let t = 0; t < prazo; t += 20) {
        const i = chegou.findIndex(serve);
        if (i >= 0) return chegou.splice(i, 1)[0];
        await espera(20);
      }
      throw new Error(`não chegou; na fila: ${JSON.stringify(chegou)}`);
    };
    ws.send(JSON.stringify({ tipo: 'entrar', chave: CHAVES.lucy }));
    await ate((m) => m.tipo === 'ola');
    const p = await abrirJardim();
    await p.evaluate(() => window.__mundo.visitante.posicao.set(3, 0, 8));
    await espera(800);
    ws.send(JSON.stringify({ n: 1, plano: [{ ir: 'flores', ritmo: 'correndo' }], reacoes: [{ quando: 'chamou', corta: true, fazer: [{ ir: 'visita', ritmo: 'correndo' }] }] }));
    const um = await ate((m) => m.n === 1);
    assert.ok(um.vejo.some((v) => v.nome === 'alan'), JSON.stringify(um.vejo));
    await ate((m) => m.tipo === 'acabou');
    await espera(600);
    // O relógio é o da própria página: do clique no botão até o corpo sair do lugar na tela.
    const demora = await p.evaluate(() => new Promise((pronto, falhou) => {
      const { position } = window.__mundo.muses[0].corpo.raiz;
      const [x, z] = [position.x, position.z];
      const saiu = performance.now();
      document.querySelector('#botao-chamar').click();
      const olhar = () => {
        const passou = performance.now() - saiu;
        if (Math.hypot(position.x - x, position.z - z) > 0.05) return pronto(Math.round(passou));
        if (passou > 5000) return falhou(new Error('não saiu do lugar'));
        requestAnimationFrame(olhar);
      };
      olhar();
    }));
    console.log(`       ${demora} ms do toque em "Vem cá" ao primeiro passo na tela`);
    await ate((m) => m.tipo === 'aconteceu' && m.texto === 'Você chegou: alan.');
    assert.ok(demora < 300, `${demora} ms`);
    // O gesto: quem responde é a reação da ponte (de fábrica, repetir), e o navegador não responde por conta própria.
    ws.send(JSON.stringify({ n: 2, reacoes: [{ quando: 'acenou', fazer: [{ gesto: 'pular' }] }] }));
    await ate((m) => m.n === 2);
    await p.evaluate(() => {
      const corpo = window.__mundo.muses[0].corpo;
      window.__gestos = [];
      const original = corpo.gesto;
      corpo.gesto = (nome) => { window.__gestos.push(nome); original(nome); };
    });
    await espera(3200); // o gesto e a reação descansam
    await p.keyboard.press('Digit1'); // acenar
    await espera(1500);
    assert.deepEqual(await p.evaluate(() => window.__gestos), ['pular']);
    await foto(p, 'reacao');
    await p.context().close();
    ws.close();
  },

  async 'servidor que dormiu lembra de quem estava parado'() {
    const p = await abrirJardim();
    await p.evaluate(() => window.__mundo.visitante.posicao.set(-6, 0, 7));
    await viver([{ ir: 'flores', ritmo: 'correndo' }]);
    await espera(15000); // sem ninguém se mexer, o servidor dorme e perde a memória
    const { aconteceu } = await viver([{ ir: 'alan', ritmo: 'correndo' }]);
    assert.deepEqual(aconteceu, ['Você chegou: alan.', 'Plano terminado.']);
    await p.context().close();
  },
};

let falhas = 0;
for (const [nome, caso] of Object.entries(CASOS)) {
  try {
    await caso();
    console.log(`ok     ${nome}`);
  } catch (erro) {
    falhas++;
    console.log(`FALHOU ${nome}\n       ${erro.stack.split('\n').slice(0, 6).join('\n       ')}`);
  }
}
if (problemas.length) console.log(`FALHOU erros na página:\n${problemas.join('\n')}`);
await navegador.close();
site.fechar();
ponte.desligar();
const passou = !falhas && !problemas.length;
console.log(passou ? 'PASSOU. Imagens em testes/saida/corpo-*.png' : 'FALHOU');
process.exit(passou ? 0 : 1);
