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
