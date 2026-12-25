import * as THREE from 'three';
import { limitar, suavizar } from '../comum/numeros.js';

const ALTURA_COSTAS = 1.25; // para onde a câmera olha, em terceira pessoa
const ALTURA_OLHOS = 1.45; // com a câmera colada, vira primeira pessoa
const PERTO = 1.1; // mais perto que isto, o corpo do visitante some

// Gira em volta do visitante e se aproxima quando algo tapa a visão.
export function criarCamera(camera, { distancia = 3.4, inclinacao = 0.22 } = {}) {
  camera.rotation.order = 'YXZ'; // primeiro vira para os lados, depois inclina
  const olhar = { giro: 0, inclinacao };
  const alvo = new THREE.Vector3();
  const direcao = new THREE.Vector3(); // do visitante para a câmera
  const raio = new THREE.Raycaster();
  let desejada = distancia;
  let atual = distancia;

  function girar(x, y) {
    olhar.giro -= x;
    olhar.inclinacao = limitar(olhar.inclinacao + y, -1.2, 1.2);
  }

  // tapaVisao: grupos com poucas malhas (casa, árvore). Nunca flores nem cerca: são centenas de instâncias.
  function atualizar(dt, posicao, tapaVisao) {
    const altura = ALTURA_OLHOS + (ALTURA_COSTAS - ALTURA_OLHOS) * limitar(atual / PERTO, 0, 1);
    alvo.set(posicao.x, altura, posicao.z);
    const c = Math.cos(olhar.inclinacao);
    direcao.set(Math.sin(olhar.giro) * c, Math.sin(olhar.inclinacao), Math.cos(olhar.giro) * c);

    let livre = desejada;
    if (direcao.y < 0) livre = Math.min(livre, (altura - 0.25) / -direcao.y); // não entra no chão
    raio.set(alvo, direcao);
    raio.far = desejada + 0.3;
    const [toque] = raio.intersectObjects(tapaVisao, true);
    if (toque) livre = Math.min(livre, Math.max(toque.distance - 0.3, 0));

    atual = livre < atual ? livre : suavizar(atual, livre, 5, dt); // aproxima na hora, afasta devagar
    camera.position.copy(alvo).addScaledVector(direcao, atual);
    camera.rotation.set(-olhar.inclinacao, olhar.giro, 0);
  }

  return {
    olhar,
    girar,
    atualizar,
    aproximar(metros) { desejada = limitar(desejada + metros, 0, 6); },
    get mostraCorpo() { return atual > PERTO; },
    // Pelo que foi pedido, não pelo que a parede deixa.
    get primeiraPessoa() { return desejada <= PERTO; },
  };
}
