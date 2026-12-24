import * as THREE from 'three';

// Cores e formas tiradas de referencias/jardim-referencia.jpg.
const TRONCO = 0x8a5530;
const FOLHAS = [0x3fa35a, 0x4db368, 0x63c276];
const PINHEIRO = 0x4fa04a;
const HASTE = 0x4e8c3c;
const FLORES = [0xf4d24e, 0x6fb7e8, 0xa86fd6, 0xfdfaf4, 0xee6f9c, 0xf29a45];
const TERRA = 0x9a7350;
const CERCA = 0xfdf6ea;

const BORDA = 15; // a cerca fica em ±15

// Canteiros: [x, z, raio, quantidade de flores]. Longe da fonte, da porta e do início.
const CANTEIROS = [
  [-2.6, -7, 0.7, 14], [2.6, -7, 0.7, 14], [7, -3, 1.3, 36],
  [-7, 7, 1.3, 36], [8, 8, 1.1, 28],
];

// Sorteio com semente: o jardim sai igual em toda visita.
function sorteador(semente) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const material = (color) =>
  new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.18) });

function malha(grupo, geometria, mat, x, y, z) {
  const m = new THREE.Mesh(geometria, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  grupo.add(m);
  return m;
}

// Uma só chamada de desenho para muitos itens iguais. itens: [{x, y, z, escala, giro, cor}]
function instancias(grupo, geometria, mat, itens, sombra = true) {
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
  grupo.add(m);
  return m;
}

function arvore(grupo, x, z) {
  malha(grupo, new THREE.CylinderGeometry(0.28, 0.42, 2.4, 14), material(TRONCO), x, 1.2, z);
  // Copa em bolas: [dx, y, dz, raio, tom].
  const copa = [
    [0, 4, 0, 1.6, 1], [-1.2, 3.1, 0.3, 1, 0], [1.2, 3.2, 0.2, 1, 2],
    [0.2, 3, 1, 0.95, 1], [-0.2, 3.3, -1.1, 1, 0], [0.1, 5.1, 0, 1, 2],
  ];
  const tons = FOLHAS.map(material);
  for (const [dx, y, dz, raio, tom] of copa) {
    malha(grupo, new THREE.SphereGeometry(raio, 24, 16), tons[tom], x + dx, y, z + dz);
  }
}

function flores(grupo, sortear) {
  const itens = [];
  const semear = (x, z) => {
    const escala = 0.8 + sortear() * 0.5;
    const cor = FLORES[Math.floor(sortear() * FLORES.length)];
    itens.push({ x, z, escala, cor });
  };

  const terra = material(TERRA);
  for (const [cx, cz, raio, quantas] of CANTEIROS) {
    malha(grupo, new THREE.CylinderGeometry(raio, raio + 0.08, 0.08, 32), terra, cx, 0.04, cz);
    for (let i = 0; i < quantas; i++) {
      const a = sortear() * Math.PI * 2;
      const r = Math.sqrt(sortear()) * (raio - 0.1);
      semear(cx + Math.cos(a) * r, cz + Math.sin(a) * r);
    }
  }
  // Flores soltas junto à cerca.
  for (let i = 0; i < 90; i++) {
    const ao_longo = (sortear() * 2 - 1) * 14;
    const fora = (sortear() < 0.5 ? -1 : 1) * (12.6 + sortear() * 1.8);
    if (i % 2) semear(ao_longo, fora);
    else semear(fora, ao_longo);
  }

  const haste = new THREE.CylinderGeometry(0.015, 0.015, 0.3, 5);
  instancias(grupo, haste, material(HASTE), itens.map((f) => ({
    x: f.x, y: 0.15 * f.escala, z: f.z, escala: f.escala,
  })), false);
  // A cor de cada flor vem da instância; o material fica branco.
  instancias(grupo, new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshLambertMaterial(),
    itens.map((f) => ({ ...f, y: 0.32 * f.escala })), false);
}

function pinheirinhos(grupo, sortear) {
  // [x, z] de cada grupinho.
  const grupos = [
    [-12, -12], [12, -12], [-12.5, 3], [12.5, 1], [-11, 12], [11.5, 12.5],
    [-5.5, -11], [5.5, -11], [-10.5, -5], [10, -6],
  ];
  const itens = [];
  for (const [gx, gz] of grupos) {
    for (let i = 0; i < 3; i++) {
      const escala = 0.6 + sortear() * 0.7;
      itens.push({
        x: gx + sortear() * 1.6 - 0.8,
        y: 0.3 * escala,
        z: gz + sortear() * 1.6 - 0.8,
        escala,
      });
    }
  }
  instancias(grupo, new THREE.ConeGeometry(0.25, 0.6, 10), material(PINHEIRO), itens);
}

function cerca(grupo) {
  const branco = material(CERCA);
  const postes = [];
  const pontas = [];
  for (let i = -BORDA; i < BORDA; i++) {
    // Um passo por lado; o canto seguinte pertence ao próximo lado.
    for (const [x, z] of [[i, -BORDA], [BORDA, i], [-i, BORDA], [-BORDA, -i]]) {
      postes.push({ x, y: 0.45, z });
      pontas.push({ x, y: 0.96, z, giro: Math.PI / 4 });
    }
  }
  instancias(grupo, new THREE.BoxGeometry(0.14, 0.9, 0.14), branco, postes);
  instancias(grupo, new THREE.ConeGeometry(0.1, 0.14, 4), branco, pontas);

  for (const y of [0.35, 0.7]) {
    for (const lado of [-BORDA, BORDA]) {
      malha(grupo, new THREE.BoxGeometry(BORDA * 2, 0.08, 0.06), branco, 0, y, lado);
      malha(grupo, new THREE.BoxGeometry(0.06, 0.08, BORDA * 2), branco, lado, y, 0);
    }
  }
}

export function criarPlantas(cena, arvoreX = -8, arvoreZ = -2) {
  const grupo = new THREE.Group();
  const sortear = sorteador(20261224);
  arvore(grupo, arvoreX, arvoreZ);
  flores(grupo, sortear);
  pinheirinhos(grupo, sortear);
  cerca(grupo);
  cena.add(grupo);
  return { grupo };
}
