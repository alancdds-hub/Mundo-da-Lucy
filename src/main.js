import * as THREE from 'three';
import { criarCeuChao } from './mundo/ceu-chao.js';
import { criarControles } from './jogador/controles.js';
import { criarColisao } from './jogador/colisao.js';
import { criarFonte } from './mundo/fonte.js';
import { criarCasa } from './mundo/casa.js';
import { criarPlantas } from './mundo/plantas.js';
import { criarMarcador } from './personagens/marcador.js';

const aviso = document.getElementById('aviso');

// Com o celular em pé a visão fica estreita: abre o campo vertical (até 88°)
// para manter cerca de 48° na horizontal.
function campoDeVisao(proporcao) {
  const vertical = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(24)) / proporcao));
  return THREE.MathUtils.clamp(vertical, 70, 88);
}

// Abrir com ?fps no fim do endereço mostra os quadros por segundo.
function criarMedidor() {
  if (!new URLSearchParams(location.search).has('fps')) return () => {};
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
    caixa.textContent = `${Math.round((quadros * 1000) / (agora - inicio))} fps`;
    quadros = 0;
    inicio = agora;
  };
}

function iniciar() {
  const renderizador = new THREE.WebGLRenderer({ antialias: true });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderizador.domElement);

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

  // Início do visitante: olhos a 1,6 m, olhando para a casa (-z).
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
  camera.position.set(0, 1.6, 9);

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

  const controles = criarControles(camera, renderizador.domElement, colisao);
  const medir = criarMedidor();
  const relogio = new THREE.Clock();

  renderizador.setAnimationLoop(() => {
    // Teto de 0,25 s: depois de uma pausa longa o visitante não dá um salto.
    const dt = Math.min(relogio.getDelta(), 0.25);
    controles.atualizar(dt);
    for (const objeto of objetos) objeto.atualizar?.(dt);
    renderizador.render(cena, camera);
    medir();
  });
  aviso.hidden = true;
}

try {
  iniciar();
} catch (erro) {
  console.error(erro);
  aviso.textContent = 'Este aparelho ou navegador não conseguiu abrir o 3D (WebGL).';
}
