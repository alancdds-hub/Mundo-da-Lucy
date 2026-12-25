// Pátio claro com borda rosa, caminho até a porta da casa e poste, como em referencias/jardim-referencia.jpg.
import * as THREE from 'three';
import { material, malha } from '../comum/formas.js';

const PISO = 0xdccfb6;
const BORDA = 0xeaa4b8;
const FERRO = 0x23232e;
const CHAPEU = 0xec86a6;
const LUZ = 0xf6e3b0;

const RAIO = 3.3; // do pátio
const FONTE = 2.0; // o caminho dá a volta nela por fora deste raio
const LARGURA = 1.4; // do caminho
const PORTA = -7.4; // até onde o caminho vai
const RAIO_DO_POSTE = 0.12;

// (x, z): meio do pátio, na frente da fonte, que fica em (0, 0).
export function criarPatio(cena, x = 0, z = 5.7) {
  const grupo = new THREE.Group();
  const piso = material(PISO, 0.12);

  // Peças deitadas quase na mesma altura: cada uma um pouco acima da outra, para não piscarem.
  const deitar = (geometria, px, py, pz) => {
    const m = malha(grupo, geometria.rotateX(-Math.PI / 2), piso, px, py, pz);
    m.castShadow = false;
    return m;
  };
  deitar(new THREE.CircleGeometry(RAIO, 48), x, 0.016, z);
  deitar(new THREE.RingGeometry(FONTE - 0.1, FONTE + LARGURA * 0.75, 48), 0, 0.012, 0);
  const comeco = -(FONTE + 0.6);
  deitar(new THREE.PlaneGeometry(LARGURA, comeco - PORTA), 0, 0.014, (comeco + PORTA) / 2);

  const borda = malha(grupo, new THREE.TorusGeometry(RAIO, 0.1, 10, 64).rotateX(Math.PI / 2).scale(1, 0.7, 1), material(BORDA), x, 0.02, z);
  borda.castShadow = false;

  // Poste na beira do pátio.
  const px = x - RAIO - 0.45;
  const pz = z - 1.2;
  malha(grupo, new THREE.CylinderGeometry(0.05, 0.07, 2.5, 12), material(FERRO), px, 1.25, pz);
  malha(grupo, new THREE.CylinderGeometry(0.16, 0.2, 0.12, 16), material(FERRO), px, 0.06, pz);
  const luz = malha(grupo, new THREE.SphereGeometry(0.2, 18, 14), material(LUZ, 0.45), px, 2.6, pz);
  luz.castShadow = false;
  malha(grupo, new THREE.ConeGeometry(0.42, 0.3, 20), material(CHAPEU), px, 2.86, pz);

  // A luz fica sempre na cena (apagada de dia): pôr e tirar luz faz o jogo engasgar.
  const clarao = new THREE.PointLight(0xffd68a, 0, 10, 1.6);
  clarao.position.set(px, 2.5, pz);
  grupo.add(clarao);
  const apagado = luz.material.emissive.clone();
  const aceso = new THREE.Color(0xfff0c2);

  cena.add(grupo);
  return {
    grupo,
    noite(quanto) {
      clarao.intensity = 16 * quanto;
      luz.material.emissive.copy(apagado).lerp(aceso, quanto);
    },
    colisores: [{ x: px, z: pz, raio: RAIO_DO_POSTE }],
    lugares: { patio: { x, z } },
    // Para o som do passo: aqui é pedra ou grama?
    temPiso: (px, pz) => Math.hypot(px - x, pz - z) < RAIO || Math.hypot(px, pz) < FONTE + LARGURA * 0.75
      || (Math.abs(px) < LARGURA / 2 && pz < 0 && pz > PORTA),
  };
}
