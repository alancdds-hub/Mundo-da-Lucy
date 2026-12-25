// Laço, headset, flor, óculos e maria-chiquinha. Servem a qualquer personagem.
// Medidas para uma cabeça de raio 1, frente em +z; quem veste escolhe posição e escala.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { material } from '../comum/formas.js';

const MIOLO_DA_FLOR = '#f4c95d';
const MEIA_VOLTA = Math.PI / 2;

const esfera = (raio, l = 10, a = 8) => new THREE.SphereGeometry(raio, l, a);
const cilindro = (raio, altura, lados = 16) => new THREE.CylinderGeometry(raio, raio, altura, lados);
const caixa = (l, a, f) => new THREE.BoxGeometry(l, a, f);

// Haste do microfone: sai do fone e contorna o rosto por fora.
const haste = () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(-1.1, -0.12, 0.05), new THREE.Vector3(-1.05, -0.55, 0.65), new THREE.Vector3(-0.62, -0.5, 0.86),
), 12, 0.03, 8);

const molde = new THREE.Object3D();
// Uma geometria já posicionada e com a cor dela.
function parte(cor, geometria, [x, y, z] = [0, 0, 0], giro = [0, 0, 0], escala = [1, 1, 1]) {
  molde.position.set(x, y, z);
  molde.rotation.set(...giro);
  molde.scale.set(...escala);
  molde.updateMatrix();
  return { cor, geometria: geometria.applyMatrix4(molde.matrix) };
}

const RECEITAS = {
  laco: (cor) => [
    ...[-1, 1].flatMap((s) => [
      // Os cones ficam deitados, com as pontas no nó.
      parte(cor, new THREE.ConeGeometry(0.2, 0.42, 4), [s * 0.2, 0, 0], [0, 0, s * MEIA_VOLTA], [1, 1, 0.45]),
      parte(cor, caixa(0.1, 0.5, 0.03), [s * 0.12, -0.28, 0], [0, 0, s * 0.35]),
    ]),
    parte(cor, esfera(0.09)),
  ],
  headset: (cor) => [
    parte(cor, new THREE.TorusGeometry(1.1, 0.055, 8, 32, Math.PI)),
    ...[-1, 1].map((s) => parte(cor, cilindro(0.27, 0.16), [s * 1.08, -0.05, 0], [0, 0, MEIA_VOLTA])),
    parte(cor, haste()),
    parte(cor, esfera(0.075), [-0.62, -0.5, 0.86]),
  ],
  'maria-chiquinha': (cor) => [-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) =>
    parte(cor, esfera(0.42 - i * 0.055, 12, 10),
      [s * (1.12 + Math.sin(i * 0.55) * 0.28), 0.62 - i * 0.52, -0.2], [0, 0, 0], [0.8, 1, 0.8]))),
  flor: (cor) => [
    ...[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2 + MEIA_VOLTA;
      return parte(cor, esfera(0.15), [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0], [0, 0, 0], [1, 1, 0.4]);
    }),
    parte(MIOLO_DA_FLOR, esfera(0.07), [0, 0, 0.06]),
  ],
  oculos: (cor) => [
    ...[-1, 1].map((s) => parte(cor, cilindro(0.23, 0.06), [s * 0.27, 0, 0], [MEIA_VOLTA, 0, 0])),
    parte(cor, caixa(0.12, 0.04, 0.04), [0, 0.03, 0]),
  ],
};

const materiais = new Map();
const prontos = new Map(); // peças iguais dividem geometria

// Junta as partes da mesma cor: uma chamada de desenho por cor.
function montar(receita, cor) {
  const porCor = new Map();
  for (const p of receita(cor)) porCor.set(p.cor, [...(porCor.get(p.cor) ?? []), p.geometria]);
  return [...porCor].map(([valor, geometrias]) => {
    if (!materiais.has(valor)) materiais.set(valor, material(valor));
    const geometria = mergeGeometries(geometrias);
    for (const g of geometrias) g.dispose();
    return { geometria, mat: materiais.get(valor) };
  });
}

// Devolve um Group, ou null se o tipo não existe.
export function criarAcessorio(tipo, cor) {
  if (!Object.hasOwn(RECEITAS, tipo)) {
    console.warn(`acessório desconhecido: ${tipo}`);
    return null;
  }
  const chave = `${tipo} ${cor}`;
  if (!prontos.has(chave)) prontos.set(chave, montar(RECEITAS[tipo], cor));
  const grupo = new THREE.Group();
  for (const { geometria, mat } of prontos.get(chave)) {
    const m = new THREE.Mesh(geometria, mat);
    m.receiveShadow = true; // como o boneco: não faz sombra, ela só é desenhada uma vez
    grupo.add(m);
  }
  return grupo;
}
