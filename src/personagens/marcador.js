import * as THREE from 'three';

// Marca o lugar de um personagem enquanto o modelo 3D não existe.
// Serve para qualquer Muse: nome, cor e posição vêm de fora.
function placa(nome) {
  const tela = document.createElement('canvas');
  tela.width = 256;
  tela.height = 96;
  const ctx = tela.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#d93a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 80, 40);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#234';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(nome, 128, 51, 210);
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura }));
  sprite.scale.set(0.8, 0.3, 1);
  return sprite;
}

export function criarMarcador(cena, { nome, cor, x, z }) {
  const grupo = new THREE.Group();
  grupo.position.set(x, 0, z);
  const material = new THREE.MeshLambertMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.25 });

  const pino = new THREE.Group();
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 24), material);
  ponta.rotation.x = Math.PI;
  ponta.position.y = 0.7;
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), material);
  bola.position.y = 1.25;
  ponta.castShadow = bola.castShadow = true;
  pino.add(ponta, bola);

  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 40), material);
  anel.rotation.x = -Math.PI / 2;
  anel.position.y = 0.04;

  const etiqueta = placa(nome);
  etiqueta.position.y = 1.8;
  grupo.add(pino, anel, etiqueta);
  cena.add(grupo);

  let tempo = 0;
  function atualizar(dt) {
    tempo += dt;
    pino.position.y = Math.sin(tempo * 2) * 0.06;
  }

  return { grupo, atualizar };
}
