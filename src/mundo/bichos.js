// Borboletas e abelhas que passeiam entre as flores, e a cerca viva no horizonte.
import * as THREE from 'three';
import { material, sorteador, achatar } from '../comum/formas.js';

const ASAS = [0x6fb7e8, 0xf4d24e, 0xee6f9c, 0xa86fd6, 0xfdfaf4, 0xf29a45];
const CERCA_VIVA = 0x4f9e4a;
// Voltas que os bichos dão: [x, z, raio, altura].
const VOLTAS = [[7, -3, 1.6, 0.9], [-7, 7, 1.8, 1], [8, 8, 1.5, 0.8], [0, 6, 4.2, 1.5], [-2.6, -6.6, 1.2, 0.8], [2.6, -6.6, 1.2, 0.9]];

function criarCercaViva(grupo) {
  const sortear = sorteador(77);
  const verde = material(CERCA_VIVA, 0.12);
  const moitas = new THREE.Group();
  const bola = new THREE.SphereGeometry(1, 10, 7);
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    const raio = 25 + sortear() * 2;
    const m = new THREE.Mesh(bola, verde);
    m.position.set(Math.cos(a) * raio, 0.3, Math.sin(a) * raio);
    m.scale.set(2.6 + sortear(), 1.5 + sortear() * 0.7, 2.6 + sortear());
    moitas.add(m);
  }
  achatar(moitas); // tudo num desenho só
  grupo.add(moitas);
}

export function criarBichos(cena) {
  const grupo = new THREE.Group();
  criarCercaViva(grupo);

  // Cada bicho são duas asas: um triângulo arredondado de cada lado, na mesma malha instanciada.
  const forma = new THREE.CircleGeometry(0.09, 10).scale(1, 1.25, 1).translate(0.085, 0, 0).rotateX(-Math.PI / 2);
  const asas = new THREE.InstancedMesh(forma, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), VOLTAS.length * 2);
  const corpos = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.014, 0.09, 2, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x33302c }), VOLTAS.length);
  asas.frustumCulled = corpos.frustumCulled = false; // mudam de lugar a cada quadro
  const cor = new THREE.Color();
  VOLTAS.forEach((_, i) => {
    cor.set(ASAS[i % ASAS.length]);
    asas.setColorAt(i * 2, cor);
    asas.setColorAt(i * 2 + 1, cor);
  });
  grupo.add(asas, corpos);
  cena.add(grupo);

  const bicho = new THREE.Object3D();
  const asa = new THREE.Object3D();
  bicho.add(asa);
  let tempo = 0;

  function atualizar(dt) {
    tempo += dt;
    for (let i = 0; i < VOLTAS.length; i++) {
      const [x, z, raio, y] = VOLTAS[i];
      const t = tempo * (0.35 + i * 0.04) + i * 2.1;
      // Volta torta, para não parecer um carrossel.
      const px = x + Math.cos(t) * raio + Math.sin(t * 2.7) * 0.35;
      const pz = z + Math.sin(t * 1.13) * raio + Math.cos(t * 2.1) * 0.35;
      bicho.position.set(px, y + Math.sin(t * 3.3) * 0.22, pz);
      bicho.rotation.y = Math.atan2(-Math.sin(t) * raio, Math.cos(t * 1.13) * raio);
      bicho.updateMatrixWorld();
      corpos.setMatrixAt(i, bicho.matrixWorld);
      const bate = 0.35 + Math.abs(Math.sin(tempo * 11 + i)) * 0.95;
      for (const lado of [0, 1]) {
        asa.rotation.set(0, lado ? Math.PI : 0, bate);
        asa.updateMatrixWorld();
        asas.setMatrixAt(i * 2 + lado, asa.matrixWorld);
      }
    }
    asas.instanceMatrix.needsUpdate = corpos.instanceMatrix.needsUpdate = true;
  }
  atualizar(0);

  // À noite eles dormem.
  return { grupo, atualizar, noite(quanto) { asas.visible = corpos.visible = quanto < 0.5; } };
}
