import * as THREE from 'three';
import { material, malha, caixa } from '../comum/formas.js';

// Cores tiradas de referencias/jardim-referencia.jpg.
const PAREDE = 0xf1e6cf;
const TELHADO = 0xee7585;
const MADEIRA = 0xa8774a;
const VIDRO = 0xb9dce8;
const BRANCO = 0xfdfaf4;

const LARGURA = 6;
const FUNDO = 4.5;
const PAREDE_ALTURA = 3;
const TELHADO_ALTURA = 1.8;
// A casa é um pouco mais clara que o resto do cenário.
const BRILHO = 0.22;

// Casa com a porta virada para +z (para a fonte). (x, z) é o centro.
export function criarCasa(cena, x = 0, z = -10) {
  const grupo = new THREE.Group();
  grupo.position.set(x, 0, z);

  const parede = material(PAREDE, BRILHO);
  const telhado = material(TELHADO, BRILHO);
  const madeira = material(MADEIRA, BRILHO);
  const vidro = material(VIDRO, BRILHO);
  const branco = material(BRANCO, BRILHO);
  const frente = FUNDO / 2;

  caixa(grupo, LARGURA, PAREDE_ALTURA, FUNDO, parede, 0, PAREDE_ALTURA / 2, 0);

  // Frontões (triângulos) na frente e atrás.
  const triangulo = new THREE.Shape()
    .moveTo(-LARGURA / 2, 0)
    .lineTo(LARGURA / 2, 0)
    .lineTo(0, TELHADO_ALTURA);
  const sotao = new THREE.ExtrudeGeometry(triangulo, { depth: FUNDO, bevelEnabled: false });
  malha(grupo, sotao, parede, 0, PAREDE_ALTURA, -frente);

  // Duas águas com beiral.
  const inclinacao = Math.atan2(TELHADO_ALTURA, LARGURA / 2);
  const meia = LARGURA / 2 + 0.4;
  const comprimento = meia / Math.cos(inclinacao);
  const meioY = PAREDE_ALTURA + TELHADO_ALTURA - (meia * Math.tan(inclinacao)) / 2 + 0.1;
  for (const lado of [-1, 1]) {
    const agua = caixa(grupo, comprimento, 0.18, FUNDO + 0.6, telhado, (lado * meia) / 2, meioY, 0);
    agua.rotation.z = -lado * inclinacao;
  }
  caixa(grupo, 0.3, 0.2, FUNDO + 0.64, telhado, 0, PAREDE_ALTURA + TELHADO_ALTURA + 0.14, 0);
  caixa(grupo, 0.55, 1.5, 0.55, madeira, -1.8, 4.5, -0.8);

  // Porta de 2,2 m, com moldura, maçaneta e degrau.
  caixa(grupo, 1.3, 2.3, 0.08, branco, 0, 1.15, frente);
  caixa(grupo, 1.1, 2.2, 0.14, madeira, 0, 1.1, frente);
  malha(grupo, new THREE.SphereGeometry(0.07, 12, 8), material(0xf4c95d, BRILHO), 0.35, 1.05, frente + 0.12);
  caixa(grupo, 1.7, 0.12, 0.6, branco, 0, 0.06, frente + 0.3);

  // Janelas: duas na frente e uma em cada lado, na altura dos olhos.
  const janelas = [
    [-1.9, frente, 0],
    [1.9, frente, 0],
    [-LARGURA / 2, 0, -Math.PI / 2],
    [LARGURA / 2, 0, Math.PI / 2],
  ];
  for (const [jx, jz, giro] of janelas) {
    const janela = new THREE.Group();
    janela.position.set(jx, 1.6, jz);
    janela.rotation.y = giro;
    caixa(janela, 1.2, 1.1, 0.08, branco, 0, 0, 0);
    caixa(janela, 1.0, 0.9, 0.12, vidro, 0, 0, 0);
    caixa(janela, 0.06, 0.9, 0.15, branco, 0, 0, 0);
    caixa(janela, 1.35, 0.1, 0.22, branco, 0, -0.6, 0.06);
    grupo.add(janela);
  }

  cena.add(grupo);
  const apagado = vidro.emissive.clone();
  const aceso = new THREE.Color(0xffc95e).multiplyScalar(0.9);
  return {
    grupo,
    noite(quanto) { vidro.emissive.copy(apagado).lerp(aceso, quanto); }, // janelas acesas
    colisores: [{ x, z, largura: LARGURA, fundo: FUNDO }],
    lugares: { casa: { x, z: z + FUNDO / 2 + 1.4 } },
    tapaVisao: [grupo],
  };
}
