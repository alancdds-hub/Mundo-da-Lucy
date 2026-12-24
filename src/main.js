import * as THREE from 'three';
import { criarCeuChao } from './mundo/ceu-chao.js';

const aviso = document.getElementById('aviso');

function iniciar() {
  const renderizador = new THREE.WebGLRenderer({ antialias: true });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderizador.domElement);

  const cena = new THREE.Scene();
  criarCeuChao(cena);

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

  renderizador.setAnimationLoop(() => renderizador.render(cena, camera));
  aviso.hidden = true;
}

try {
  iniciar();
} catch (erro) {
  console.error(erro);
  aviso.textContent = 'Este aparelho ou navegador não conseguiu abrir o 3D (WebGL).';
}
