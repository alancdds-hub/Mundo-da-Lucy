// Peças que o cenário e os personagens repetem.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// emissive clareia a frente, que recebe pouco sol.
export const material = (cor, brilho = 0.18) =>
  new THREE.MeshLambertMaterial({ color: cor, emissive: new THREE.Color(cor).multiplyScalar(brilho) });

// A mesma tinta de material(), com a cor em cada ponto: peças de cores diferentes viram um desenho só.
let tinta = null;
function materialPintado() {
  if (tinta) return tinta;
  tinta = new THREE.MeshLambertMaterial({ vertexColors: true });
  tinta.onBeforeCompile = (programa) => {
    programa.fragmentShader = programa.fragmentShader
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * 0.18;');
  };
  return tinta;
}

// Junta numa malha só tudo o que está parado dentro de "pai". Não entra em "vivos": articulações e peças que se mexem.
export function achatar(pai, vivos = new Set()) {
  const geometrias = [];
  const usadas = [];
  (function olhar(grupo, matriz) {
    for (const f of grupo.children) {
      if (vivos.has(f)) continue;
      f.updateMatrix();
      const m = new THREE.Matrix4().multiplyMatrices(matriz, f.matrix);
      if (f.isMesh && f.material.isMeshLambertMaterial && !f.material.vertexColors) {
        const g = f.geometry.clone().applyMatrix4(m);
        const cores = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < cores.length; i += 3) f.material.color.toArray(cores, i);
        geometrias.push(g.setAttribute('color', new THREE.BufferAttribute(cores, 3)));
        usadas.push(f);
      }
      olhar(f, m);
    }
  })(pai, new THREE.Matrix4());
  if (!geometrias.length) return;
  for (const f of usadas) f.removeFromParent();
  const malha = new THREE.Mesh(mergeGeometries(geometrias), materialPintado());
  for (const g of geometrias) g.dispose();
  malha.receiveShadow = true; // não faz sombra: ela só é desenhada uma vez
  malha.userData.propria = true; // a geometria é só deste corpo: descartar junto
  pai.add(malha);
}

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
