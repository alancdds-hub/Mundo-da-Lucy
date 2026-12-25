import * as THREE from 'three';
import { textura } from '../comum/formas.js';

const PEDRA = 0xe8ded0;
const AGUA = 0x63c3e6;
const GOTAS = 360;
const JATOS = 12;
const RAIO = 1.8;
const BORDA = 1.05; // a borda passa um pouco do raio da bacia

// Gota redonda desenhada em código.
const texturaGota = () => textura(32, 32, (ctx) => {
  ctx.fillStyle = '#fff';
  ctx.arc(16, 16, 15, 0, Math.PI * 2);
  ctx.fill();
});

// Bacia: perfil girado em torno do eixo, com borda e interior.
function bacia(raio, altura, material) {
  const perfil = [
    [0, 0], [raio * 0.82, 0], [raio, altura * 0.8], [raio * BORDA, altura],
    [raio * 0.9, altura], [raio * 0.84, altura * 0.45], [0, altura * 0.45],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const malha = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), material);
  malha.castShadow = malha.receiveShadow = true;
  return malha;
}

function disco(raio, y, material) {
  const malha = new THREE.Mesh(new THREE.CircleGeometry(raio, 40), material);
  malha.rotation.x = -Math.PI / 2;
  malha.position.y = y;
  return malha;
}

export function criarFonte(cena, x = 0, z = 0) {
  const grupo = new THREE.Group();
  grupo.position.set(x, 0, z);

  // DoubleSide: o perfil da bacia precisa aparecer por fora e por dentro.
  const pedra = new THREE.MeshLambertMaterial({ color: PEDRA, side: THREE.DoubleSide, emissive: 0x37322a });
  const agua = new THREE.MeshLambertMaterial({ color: AGUA, transparent: true, opacity: 0.85 });

  grupo.add(bacia(RAIO, 0.6, pedra), disco(1.56, 0.48, agua));

  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.1, 20), pedra);
  coluna.position.y = 0.75;
  coluna.castShadow = true;
  grupo.add(coluna);

  const alta = bacia(0.65, 0.28, pedra);
  alta.position.y = 1.2;
  grupo.add(alta, disco(0.56, 1.42, agua));

  const bico = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), pedra);
  bico.position.y = 1.55;
  grupo.add(bico);

  const posicoes = new Float32Array(GOTAS * 3);
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
  const gotas = new THREE.Points(geometria, new THREE.PointsMaterial({
    color: 0xd6f3ff, size: 0.07, map: texturaGota(), alphaTest: 0.5,
  }));
  gotas.frustumCulled = false; // as posições mudam a cada quadro
  grupo.add(gotas);
  cena.add(grupo);

  // Cada gota percorre um arco do bico até a bacia de baixo, em ciclo.
  let tempo = 0;
  function atualizar(dt) {
    tempo += dt;
    for (let i = 0; i < GOTAS; i++) {
      const angulo = ((i % JATOS) / JATOS) * Math.PI * 2;
      const t = (tempo * 0.8 + Math.floor(i / JATOS) / (GOTAS / JATOS)) % 1;
      const raio = 0.1 + 1.15 * t;
      posicoes[i * 3] = Math.cos(angulo) * raio;
      posicoes[i * 3 + 1] = 1.55 + 2.2 * t - 3.27 * t * t; // termina em 0,48 (água)
      posicoes[i * 3 + 2] = Math.sin(angulo) * raio;
    }
    geometria.attributes.position.needsUpdate = true;
  }
  atualizar(0);

  // Sem tapaVisao: é baixa e a câmera vê por cima.
  return {
    grupo,
    colisores: [{ x, z, raio: RAIO * BORDA }],
    lugares: { fonte: { x: x + 1.9, z: z + 1.9 } },
    atualizar,
  };
}
