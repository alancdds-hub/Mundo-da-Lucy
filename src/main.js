import * as THREE from 'three';
import { criarCeuChao } from './mundo/ceu-chao.js';
import { criarControles } from './jogador/controles.js';
import { criarFonte } from './mundo/fonte.js';
import { criarCasa } from './mundo/casa.js';
import { criarPlantas } from './mundo/plantas.js';
import { criarMarcador } from './personagens/marcador.js';

const aviso = document.getElementById('aviso');

function iniciar() {
  const renderizador = new THREE.WebGLRenderer({ antialias: true });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderizador.domElement);

  const cena = new THREE.Scene();
  criarCeuChao(cena);
  criarCasa(cena, 0, -10);
  criarPlantas(cena, -8, -2);
  // Posições da planta em docs/ETAPA-1.md.
  const animados = [
    criarFonte(cena, 0, 0),
    criarMarcador(cena, { nome: 'Lucy', cor: 0xffd23f, x: 2.5, z: 2 }),
  ];

  // Início do visitante: olhos a 1,6 m, olhando para a casa (-z).
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
  camera.position.set(0, 1.6, 9);

  function ajustar() {
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    renderizador.setSize(largura, altura);
  }
  window.addEventListener('resize', ajustar);
  ajustar();

  const controles = criarControles(camera, renderizador.domElement);
  const relogio = new THREE.Clock();

  renderizador.setAnimationLoop(() => {
    // Teto de 0,25 s: depois de uma pausa longa o visitante não dá um salto.
    const dt = Math.min(relogio.getDelta(), 0.25);
    controles.atualizar(dt);
    for (const animado of animados) animado.atualizar(dt);
    renderizador.render(cena, camera);
  });
  aviso.hidden = true;
}

try {
  iniciar();
} catch (erro) {
  console.error(erro);
  aviso.textContent = 'Este aparelho ou navegador não conseguiu abrir o 3D (WebGL).';
}
