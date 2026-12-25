// Peças que o cenário e os personagens repetem.
import * as THREE from 'three';

// emissive clareia a frente, que recebe pouco sol.
export const material = (cor, brilho = 0.18) =>
  new THREE.MeshLambertMaterial({ color: cor, emissive: new THREE.Color(cor).multiplyScalar(brilho) });

// Malha com sombras, já posicionada dentro de "pai".
export function malha(pai, geometria, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometria, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  pai.add(m);
  return m;
}

export const caixa = (pai, l, a, f, mat, x, y, z) =>
  malha(pai, new THREE.BoxGeometry(l, a, f), mat, x, y, z);

// Uma só chamada de desenho para muitos itens iguais. itens: [{x, y, z, escala, giro, cor}]
export function instancias(pai, geometria, mat, itens, sombra = true) {
  const m = new THREE.InstancedMesh(geometria, mat, itens.length);
  const molde = new THREE.Object3D();
  const cor = new THREE.Color();
  itens.forEach(({ x, y, z, escala = 1, giro = 0, cor: c }, i) => {
    molde.position.set(x, y, z);
    molde.rotation.y = giro;
    molde.scale.setScalar(escala);
    molde.updateMatrix();
    m.setMatrixAt(i, molde.matrix);
    if (c !== undefined) m.setColorAt(i, cor.set(c));
  });
  m.castShadow = sombra;
  m.receiveShadow = true;
  pai.add(m);
  return m;
}

// Sorteio com semente: o jardim sai igual em toda visita.
export function sorteador(semente) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Imagem desenhada em código (sem arquivo).
export function textura(largura, altura, desenhar) {
  const tela = document.createElement('canvas');
  tela.width = largura;
  tela.height = altura;
  desenhar(tela.getContext('2d'));
  const imagem = new THREE.CanvasTexture(tela);
  imagem.colorSpace = THREE.SRGBColorSpace;
  return imagem;
}

let texturaDaSombra = null; // uma só para todos os personagens

// Sombra falsa no chão, para quem se mexe: a sombra de verdade só é desenhada uma vez.
export function sombraRedonda(raio) {
  texturaDaSombra ??= textura(64, 64, (ctx) => {
    const degrade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    degrade.addColorStop(0, 'rgba(20,50,20,.55)');
    degrade.addColorStop(1, 'rgba(20,50,20,0)');
    ctx.fillStyle = degrade;
    ctx.fillRect(0, 0, 64, 64);
  });
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(raio * 2, raio * 2),
    new THREE.MeshBasicMaterial({ map: texturaDaSombra, transparent: true, depthWrite: false })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.02; // um pouco acima do chão, para não piscar
  return sombra;
}
