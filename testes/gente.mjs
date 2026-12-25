// Duas pessoas no jardim ao mesmo tempo: o Alan e uma visita sem chave.
// Uso: cd servidor && npm i && cd ../testes && npm i && node gente.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { ligarPonte, CHAVES } from './ponte-local.mjs';
import { abrirNavegador, servirSite, prepararPagina, SAIDA } from './pagina.mjs';

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ponte = await ligarPonte({ TESTE_RAPIDO: '1', VISITAS: '1' });
const site = await servirSite({ ligacao: ponte.endereco });
const navegador = await abrirNavegador();
const problemas = [];

async function abrirJardim(chave) {
  const contexto = await navegador.newContext({ viewport: { width: 700, height: 500 } });
  const pagina = await prepararPagina(contexto, (texto) => problemas.push(texto));
  await pagina.goto(`${site.endereco}/?teste&ponte=${ponte.endereco}${chave ? `#chave=${chave}` : ''}`);
  await pagina.waitForFunction(() => window.__mundo?.muses.length, null, { timeout: 30000 });
  return pagina;
}
const por = (p, x, z) => p.evaluate(([x, z]) => window.__mundo.visitante.posicao.set(x, 0, z), [x, z]);
const lucyEm = (p) => p.evaluate(() => { const { x, z } = window.__mundo.muses[0].corpo.raiz.position; return [x, z]; });
const outroEm = (p) => p.evaluate(() => {
  const { cena, visitante, muses } = window.__mundo;
  const corpos = cena.children.filter((o) => o.isGroup && o.visible && o.userData.pessoa);
  return corpos.map((o) => [o.position.x, o.position.z]);
});
const perto = (a, b, d = 0.15) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d;
const foto = (p, nome) => p.screenshot({ path: path.join(SAIDA, `gente-${nome}.png`) });

const alan = await abrirJardim(CHAVES.alan);
const visita = await abrirJardim();
await espera(1000);

const CASOS = {
  async 'cada um vê o outro no lugar certo'() {
    await por(alan, 5, 6);
    await por(visita, 3, 7);
    await espera(1200);
    assert.ok(perto((await outroEm(visita))[0], [5, 6]), JSON.stringify(await outroEm(visita)));
    assert.ok(perto((await outroEm(alan))[0], [3, 7]), JSON.stringify(await outroEm(alan)));
    await foto(alan, 'alan');
    await foto(visita, 'visita');
  },
  async 'a Lucy anda igual nas duas telas'() {
    await alan.locator('#botao-chamar').click();
    await espera(1200);
    assert.ok(perto(await lucyEm(alan), await lucyEm(visita), 0.5), 'andando, cada uma num lugar');
    await espera(3500);
    const [a, b] = [await lucyEm(alan), await lucyEm(visita)];
    assert.ok(perto(a, b), `${a} e ${b}`);
    assert.ok(perto(a, [5, 6], 1.5), 'a Lucy não foi até o Alan');
  },
  async 'a visita chama a Lucy, que vai; mas não conversa nem ouve a conversa'() {
    await por(visita, -5, 6);
    await espera(500);
    await visita.locator('#botao-chamar').click();
    await espera(8500);
    assert.ok(perto(await lucyEm(alan), [-5, 6], 1.6), String(await lucyEm(alan)));
    assert.equal(await visita.locator('#botao-conversa').isVisible(), false);
    await fetch(`${ponte.endereco}/v1/turno`, { method: 'POST', headers: { authorization: `Bearer ${CHAVES.lucy}` }, body: JSON.stringify({ falar: 'Segredo do Alan', espera: 0 }) });
    await espera(500);
    assert.ok(!(await visita.content()).includes('Segredo'));
    assert.equal(await visita.locator('.balao.visivel').textContent(), '💬');
    await foto(visita, 'murmurio');
  },
  async 'o Alan sai: some da tela da visita; com a Lucy ligada a visita não a move, sem ela a Lucy vem'() {
    await alan.context().close();
    await espera(800);
    assert.equal((await outroEm(visita)).length, 0);
    await por(visita, 8, 0);
    await espera(400);
    await visita.locator('#botao-chamar').click();
    await espera(700);
    assert.equal(await visita.evaluate(() => window.__mundo.muses[0].estado), 'parado');
    await espera(5000); // ela some: 💤
    await visita.locator('#botao-chamar').click();
    await espera(1500);
    assert.equal(await visita.evaluate(() => window.__mundo.muses[0].estado), 'andando');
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
console.log(passou ? 'PASSOU. Imagens em testes/saida/gente-*.png' : 'FALHOU');
process.exit(passou ? 0 : 1);
