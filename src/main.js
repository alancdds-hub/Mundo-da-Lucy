import * as THREE from 'three';
import { criarCeuChao } from './mundo/ceu-chao.js';
import { criarEntrada } from './jogador/entrada.js';
import { criarVisitante } from './jogador/visitante.js';
import { criarCamera } from './jogador/camera.js';
import { criarColisao } from './jogador/colisao.js';
import { criarFonte } from './mundo/fonte.js';
import { criarCasa } from './mundo/casa.js';
import { criarPlantas } from './mundo/plantas.js';
import { criarMarcador } from './personagens/marcador.js';
import { criarBoneco } from './personagens/boneco.js';
import { VERSAO, VISITANTE } from './config.js';

const aviso = document.getElementById('aviso');

// Com o celular em pé a visão fica estreita: abre o campo vertical (até 75°)
// para chegar perto de 42° na horizontal.
function campoDeVisao(proporcao) {
  const vertical = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(21)) / proporcao));
  return THREE.MathUtils.clamp(vertical, 60, 75);
}

const parametros = new URLSearchParams(location.search);

// Abrir com ?fps no fim do endereço mostra quadros por segundo, versão e chamadas de desenho.
function criarMedidor(renderizador) {
  if (!parametros.has('fps')) return () => {};
  const caixa = document.createElement('div');
  caixa.id = 'fps';
  caixa.textContent = '… fps';
  document.body.appendChild(caixa);
  let quadros = 0;
  let inicio = performance.now();
  return () => {
    quadros++;
    const agora = performance.now();
    if (agora - inicio < 1000) return;
    const fps = Math.round((quadros * 1000) / (agora - inicio));
    caixa.textContent = `${fps} fps · ${VERSAO} · ${renderizador.info.render.calls} desenhos`;
    quadros = 0;
    inicio = agora;
  };
}

function iniciar(renderizador) {
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  // O cenário não se mexe: a sombra é desenhada uma vez, não a cada quadro.
  renderizador.shadowMap.autoUpdate = false;
  document.body.appendChild(renderizador.domElement);
  // Se o celular derrubar o 3D e devolver, a sombra precisa ser desenhada de novo.
  renderizador.domElement.addEventListener('webglcontextrestored', () => {
    renderizador.shadowMap.needsUpdate = true;
  });

  const cena = new THREE.Scene();
  criarCeuChao(cena);
  // Posições da planta em docs/ETAPA-1.md.
  const casa = criarCasa(cena, 0, -10);
  const jardim = criarPlantas(cena, -8, -2);
  const objetos = [
    casa,
    jardim,
    criarFonte(cena, 0, 0),
    criarMarcador(cena, { nome: 'Lucy', cor: 0xffd23f, x: 2.5, z: 2 }),
  ];
  const colisao = criarColisao({
    limite: jardim.limite,
    colisores: objetos.flatMap((o) => o.colisores ?? []),
  });
  colisao.adicionar({ x: 2.5, z: 2, raio: 0.45 }); // Lucy (sai daqui na P2.6)

  renderizador.shadowMap.needsUpdate = true; // cena montada

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
  // Visitante olhando para a casa (-z), com a câmera atrás.
  const terceiraPessoa = criarCamera(camera, { distancia: 3.4 });
  const visitante = criarVisitante({ corpo: criarBoneco(VISITANTE), colisao, x: 0, z: 9 });
  cena.add(visitante.corpo.raiz);
  objetos.push(visitante.corpo);
  const tapaVisao = objetos.flatMap((o) => o.tapaVisao ?? []);

  // Boneco parado só para conferir; sai na P2.6.
  const boneco = criarBoneco({ cabelo: '#f6cf57', roupa: '#f7c948', sapato: '#b5453c', olhos: '#6b3d12', saia: true });
  boneco.raiz.position.set(1.2, 0, 5);
  boneco.olharPara(camera.position);
  cena.add(boneco.raiz);
  objetos.push(boneco);

  function ajustar() {
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    camera.aspect = largura / altura;
    camera.fov = campoDeVisao(camera.aspect);
    camera.updateProjectionMatrix();
    renderizador.setSize(largura, altura);
  }
  window.addEventListener('resize', ajustar);
  ajustar();

  const entrada = criarEntrada(renderizador.domElement);
  const medir = criarMedidor(renderizador);
  if (parametros.has('teste')) window.__mundo = { renderizador, cena, camera, visitante };
  const relogio = new THREE.Clock();

  renderizador.setAnimationLoop(() => {
    // Teto de 0,25 s: depois de uma pausa longa o visitante não dá um salto.
    const dt = Math.min(relogio.getDelta(), 0.25);
    const { lado, frente, giroX, giroY, zoom } = entrada.ler();
    terceiraPessoa.girar(giroX, giroY);
    terceiraPessoa.aproximar(zoom);
    visitante.atualizar(dt, lado, frente, terceiraPessoa.olhar.giro);
    for (const objeto of objetos) objeto.atualizar?.(dt);
    terceiraPessoa.atualizar(dt, visitante.posicao, tapaVisao);
    visitante.corpo.raiz.visible = terceiraPessoa.mostraCorpo;
    renderizador.render(cena, camera);
    medir();
  });
  aviso.hidden = true;
}

let renderizador = null;
try {
  renderizador = new THREE.WebGLRenderer({ antialias: true });
} catch (erro) {
  console.error(erro);
  aviso.textContent = 'Este aparelho ou navegador não conseguiu abrir o 3D (WebGL).';
}
if (renderizador) {
  try {
    iniciar(renderizador);
  } catch (erro) {
    console.error(erro);
    aviso.textContent = `Algo deu errado ao montar o jardim. Recarregue; se continuar, mande esta mensagem ao Alan: ${erro.message}`;
  }
}
