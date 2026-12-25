// Oito corações escondidos pelo jardim. Quem chega perto pega. Todo dia mudam de lugar.
import * as THREE from 'three';
import { material } from '../comum/formas.js';
import { lugaresDoDia } from '../comum/esconderijos.js';

const ALCANCE = 0.9; // metros

function forma() {
  const c = new THREE.Shape()
    .moveTo(0, -0.2)
    .bezierCurveTo(-0.32, 0.02, -0.24, 0.26, -0.1, 0.24)
    .bezierCurveTo(-0.03, 0.23, 0, 0.17, 0, 0.13)
    .bezierCurveTo(0, 0.17, 0.03, 0.23, 0.1, 0.24)
    .bezierCurveTo(0.24, 0.26, 0.32, 0.02, 0, -0.2);
  return new THREE.ExtrudeGeometry(c, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 8 }).center();
}

// pegos: números dos que já foram pegos hoje. aoPegar(numero, total).
export function criarCoracoes(cena, { semente, colisores, pegos = [], aoPegar }) {
  const grupo = new THREE.Group();
  const geometria = forma();
  const rosa = material(0xff5c8d, 0.45);
  const coracoes = lugaresDoDia(semente, colisores).map(({ x, z }, i) => {
    const m = new THREE.Mesh(geometria, rosa);
    m.position.set(x, 0.8, z);
    m.visible = !pegos.includes(i);
    grupo.add(m);
    return { m, sumindo: 0 };
  });
  cena.add(grupo);
  let tempo = 0;
  let total = pegos.length;

  function atualizar(dt, posicao) {
    tempo += dt;
    coracoes.forEach((c, i) => {
      if (!c.m.visible) return;
      c.m.rotation.y = tempo * 1.6 + i;
      if (c.sumindo) { // sobe e encolhe
        c.sumindo += dt;
        c.m.position.y += dt * 1.8;
        c.m.scale.setScalar(Math.max(1 + c.sumindo - c.sumindo * c.sumindo * 6, 0.01));
        if (c.sumindo > 0.6) c.m.visible = false;
        return;
      }
      c.m.position.y = 0.8 + Math.sin(tempo * 2 + i) * 0.08;
      if (Math.hypot(posicao.x - c.m.position.x, posicao.z - c.m.position.z) > ALCANCE) return;
      c.sumindo = dt;
      aoPegar(i, ++total);
    });
  }

  return { grupo, atualizar };
}
