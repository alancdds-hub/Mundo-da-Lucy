// Faz o ícone e a imagem de compartilhar com o próprio jogo. Uso: node imagens.mjs (grava em imagens/)
import fs from 'node:fs';
import path from 'node:path';
import { abrirNavegador, servirSite, prepararPagina } from './pagina.mjs';

const PASTA = path.join(import.meta.dirname, '..', 'imagens');
fs.mkdirSync(PASTA, { recursive: true });
const site = await servirSite();
const navegador = await abrirNavegador();
const pagina = await prepararPagina(await navegador.newContext({ viewport: { width: 1200, height: 630 } }), (t) => console.error(t));
await pagina.goto(`${site.endereco}/?teste&ponte=nenhuma`);
await pagina.waitForFunction(() => window.__mundo?.muses.length, null, { timeout: 30000 });

// Desenha e devolve a imagem no mesmo instante (depois a tela 3D fica em branco).
const tirar = (opcoes) => pagina.evaluate((o) => {
  const { renderizador, cena, camera, visitante, muses } = window.__mundo;
  const [muse] = muses;
  renderizador.setAnimationLoop(null);
  renderizador.setPixelRatio(1);
  renderizador.setSize(o.largura, o.altura);
  camera.clearViewOffset();
  camera.aspect = o.largura / o.altura;
  camera.fov = o.campo;
  camera.position.set(...o.de);
  camera.lookAt(...o.para);
  camera.updateProjectionMatrix();
  muse.posicao.set(0.75, 0, 5.4);
  muse.corpo.raiz.position.copy(muse.posicao);
  muse.corpo.raiz.rotation.y = o.giro;
  visitante.posicao.set(-0.75, 0, 5.4);
  visitante.corpo.raiz.rotation.y = 0.75;
  visitante.corpo.raiz.visible = o.comVisita;
  muse.mostrarPlaca(false);
  for (const corpo of [muse.corpo, visitante.corpo]) {
    corpo.falar(false);
    corpo.expressao('feliz');
    corpo.olharPara(null);
    corpo.gesto(o.gesto ?? '');
    for (let i = 0; i < 12; i++) corpo.atualizar(0.05);
  }
  const fundo = cena.children.filter((c) => o.soElas && c !== muse.corpo.raiz && !c.isLight);
  for (const c of fundo) c.visible = false;
  renderizador.setClearColor('#ffd9e6');
  renderizador.render(cena, camera);
  const imagem = renderizador.domElement.toDataURL(o.tipo, 0.9);
  for (const c of fundo) c.visible = true;
  return imagem;
}, opcoes);

const gravar = async (nome, opcoes) => {
  const imagem = await tirar({ tipo: nome.endsWith('.png') ? 'image/png' : 'image/jpeg', ...opcoes });
  fs.writeFileSync(path.join(PASTA, nome), Buffer.from(imagem.split(',')[1], 'base64'));
  console.log(nome, fs.statSync(path.join(PASTA, nome)).size, 'bytes');
};
// Rosto no meio, com sobra em volta: o celular corta os cantos do ícone.
for (const lado of [512, 192, 180]) {
  await gravar(`icone-${lado}.png`, { largura: lado, altura: lado, campo: 30, de: [0.75, 1.3, 7.75], para: [0.75, 1.17, 5.4], giro: 0, comVisita: false, soElas: true });
}
await gravar('compartilhar.jpg', { largura: 1200, altura: 630, campo: 34, de: [0.6, 1.7, 10.6], para: [0.1, 1.25, 4], giro: -0.5, gesto: 'acenar', comVisita: true });
await navegador.close();
site.fechar();
