// Corpo feito em código. Segue o contrato "Corpo" (docs/CONTRATOS.md).
// Serve a qualquer personagem: as cores e a altura vêm de fora.
import * as THREE from 'three';
import { material, sombraRedonda, achatar } from '../comum/formas.js';
import { limitar, suavizar } from '../comum/numeros.js';
import { criarGestos } from '../comum/gestos.js';

const ALTURA_BASE = 1.5; // montado nesta altura e depois escalado
const RAIO_CABECA = 0.27;
const BRACO_ABERTO = 0.25;
const OLHO_ABERTO = 1.25;
const BRACO_NO_ALTO = 2.5;
const SOBRANCELHA = 0.066; // altura, a partir do meio da cabeça
// Rosto de cada expressão: altura e giro das sobrancelhas, largura e altura da boca, arco (1 sorri, -1 entristece).
const ROSTOS = {
  neutra: [0, 0, 1, 0.25, 0],
  feliz: [0.006, 0, 1.2, 0.25, 1],
  triste: [0.004, 0.35, 0.8, 0.2, -1],
  surpresa: [0.02, 0, 1, 1, 0],
  pensando: [0.012, -0.12, 0.7, 0.2, 0],
  brava: [-0.006, -0.4, 0.9, 0.2, 0],
};
const PADRAO = {
  altura: ALTURA_BASE, pele: '#ffdcc4', cabelo: '#3b2a20', roupa: '#2f73c4', detalhe: '#fdfaf4',
  sapato: '#333333', olhos: '#222222', calca: '#2b3d63', saia: false,
};

let formas = null; // as mesmas para todos os bonecos

// Calota que afina até encostar na pele: com a borda solta, de lado parecia um boné.
function formaDoCabelo() {
  const fim = Math.PI * 0.56;
  const perfil = Array.from({ length: 17 }, (_, i) => {
    const t = (i / 16) * fim;
    const u = limitar((fim - t) / 0.5, 0, 1);
    const raio = RAIO_CABECA + 0.003 + 0.028 * u * (2 - u);
    return new THREE.Vector2(Math.sin(t) * raio, Math.cos(t) * raio);
  }).reverse(); // de baixo para cima: a frente das faces fica para fora
  return new THREE.LatheGeometry(perfil, 36);
}

function criarFormas() {
  const capsula = (raio, comprimento) => new THREE.CapsuleGeometry(raio, comprimento, 4, 12);
  const esfera = (raio, l = 16, a = 12) => new THREE.SphereGeometry(raio, l, a);
  return {
    perna: capsula(0.06, 0.36),
    sapato: esfera(0.08),
    peito: capsula(0.15, 0.22),
    saia: new THREE.CylinderGeometry(0.13, 0.34, 0.4, 24),
    barra: new THREE.TorusGeometry(0.335, 0.025, 8, 32),
    manga: esfera(0.085),
    braco: capsula(0.045, 0.26),
    cabeca: esfera(RAIO_CABECA, 24, 18),
    cabelo: formaDoCabelo(),
    sobrancelha: new THREE.CapsuleGeometry(0.009, 0.05, 2, 6).rotateZ(Math.PI / 2),
    olho: esfera(0.036, 12, 10),
    boca: esfera(0.03, 12, 8),
    // Arco para baixo do meio: sorriso. De cabeça para baixo, tristeza.
    sorriso: new THREE.TorusGeometry(0.05, 0.008, 6, 14, Math.PI * 0.62).rotateZ(-Math.PI * 0.81).translate(0, 0.04, 0),
  };
}

export function criarBoneco(aparencia = {}) {
  const a = { ...PADRAO, ...aparencia };
  formas ??= criarFormas();

  const materiais = new Map(); // um por cor, também para descartar depois
  const cor = (valor) => {
    if (!materiais.has(valor)) materiais.set(valor, material(valor));
    return materiais.get(valor);
  };
  const branco = new THREE.MeshBasicMaterial({ color: a.olhos }); // olhos não escurecem na sombra
  const labio = new THREE.MeshBasicMaterial({ color: '#c0504d' });

  function junta(pai, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    pai.add(g);
    return g;
  }
  // Recebe a sombra do cenário, mas não faz sombra: ela só é desenhada uma vez.
  function peca(pai, forma, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(forma, mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    pai.add(m);
    return m;
  }

  const raiz = new THREE.Group();
  const sombra = sombraRedonda(0.55);
  raiz.add(sombra);
  const corpo = junta(raiz, 0, 0, 0);
  corpo.scale.setScalar(a.altura / ALTURA_BASE);
  const tronco = junta(corpo, 0, 0.5, 0);

  // [esquerda da tela, direita da tela] de quem olha de frente; o braço direito do boneco é o de x negativo.
  const lados = [-1, 1].map((s) => {
    const perna = junta(corpo, s * 0.09, 0.5, 0);
    peca(perna, formas.perna, cor(a.saia ? a.pele : a.calca), 0, -0.24);
    peca(perna, formas.sapato, cor(a.sapato), 0, -0.45, 0.03).scale.set(0.9, 0.6, 1.3);
    const braco = junta(tronco, s * 0.18, 0.36, 0);
    braco.rotation.z = s * BRACO_ABERTO;
    peca(braco, formas.manga, cor(a.roupa));
    peca(braco, formas.braco, cor(a.pele), 0, -0.17);
    return { s, perna, braco };
  });
  const [direito] = lados;

  peca(tronco, formas.peito, cor(a.roupa), 0, 0.24);
  if (a.saia) {
    peca(tronco, formas.saia, cor(a.roupa));
    peca(tronco, formas.barra, cor(a.detalhe), 0, -0.2).rotation.x = Math.PI / 2;
  }

  const cabeca = junta(tronco, 0, 0.72, 0);
  cabeca.rotation.order = 'YXZ'; // primeiro vira para os lados, depois inclina
  peca(cabeca, formas.cabeca, cor(a.pele));
  peca(cabeca, formas.cabelo, cor(a.cabelo)).rotation.x = -0.55;
  const olhos = [-1, 1].map((s) => {
    const olho = peca(cabeca, formas.olho, branco, s * 0.095, 0, 0.246);
    olho.rotation.y = Math.atan2(s * 0.095, 0.246); // acompanha a curva do rosto
    olho.scale.set(0.8, OLHO_ABERTO, 0.4);
    return olho;
  });
  const sobrancelhas = [-1, 1].map((s) => {
    const m = peca(cabeca, formas.sobrancelha, cor(`#${new THREE.Color(a.cabelo).multiplyScalar(0.45).getHexString()}`), s * 0.095, SOBRANCELHA, 0.25);
    m.rotation.y = Math.atan2(s * 0.095, 0.25);
    return m;
  });
  const boca = peca(cabeca, formas.boca, labio, 0, -0.1, 0.247);
  boca.rotation.x = Math.atan2(0.1, 0.247);
  const arco = peca(cabeca, formas.sorriso, labio, 0, -0.1, 0.25);
  arco.rotation.x = boca.rotation.x;

  const apoioCabeca = junta(cabeca, 0, 0, 0);
  apoioCabeca.scale.setScalar(RAIO_CABECA);
  const apoios = { cabeca: apoioCabeca, cintura: junta(corpo, 0, 0.62, 0) };

  // Cada articulação vira um desenho só. O que se mexe sozinho fica de fora.
  const juntas = [corpo, tronco, cabeca, ...lados.flatMap(({ perna, braco }) => [perna, braco])];
  const vivos = new Set([...juntas, ...olhos, ...sobrancelhas, boca, arco, ...Object.values(apoios)]);
  for (const parte of juntas) achatar(parte, vivos);

  let velocidade = 0;
  let fase = 0;
  let balanco = 0;
  let tempo = Math.random() * 10; // para não piscarem todos juntos
  let falando = false;
  let expressaoAtual = 'neutra';
  const gestos = criarGestos();
  const escala = a.altura / ALTURA_BASE;
  let alvoDoOlhar = null;
  const ponto = new THREE.Vector3();

  function olhar(dt) {
    let giro = 0;
    let inclinacao = 0;
    if (alvoDoOlhar && !dancando) {
      raiz.updateWorldMatrix(true, false);
      raiz.worldToLocal(ponto.copy(alvoDoOlhar));
      giro = limitar(Math.atan2(ponto.x, ponto.z), -1.1, 1.1);
      const distancia = Math.hypot(ponto.x, ponto.z);
      inclinacao = limitar(-Math.atan2(ponto.y - 0.82 * a.altura, distancia), -0.5, 0.5);
    }
    cabeca.rotation.y = suavizar(cabeca.rotation.y, giro, 6, dt);
    cabeca.rotation.x = suavizar(cabeca.rotation.x, inclinacao, 6, dt);
  }

  let dancando = false;

  function atualizar(dt) {
    tempo += dt;
    fase += velocidade * dt * 4.2;
    balanco = suavizar(balanco, limitar(velocidade / 3, 0, 1), 10, dt);
    const passo = Math.sin(fase) * 0.7 * balanco;
    for (const { s, perna, braco } of lados) {
      perna.rotation.x = s * passo;
      braco.rotation.x = -s * passo;
    }
    const pose = gestos.atualizar(dt, velocidade > 0.1);
    dancando = pose.nome === 'dancar';
    corpo.position.y = Math.abs(Math.sin(fase)) * 0.03 * balanco + pose.altura;
    corpo.position.x = pose.lado * 0.07 * escala;
    corpo.rotation.y = pose.giro;
    corpo.scale.y = escala * (1 - 0.12 * pose.agachar); // o boneco não tem joelho: encolhe
    tronco.rotation.z = -pose.lado * 0.1;
    tronco.scale.y = 1 + Math.sin(tempo * 1.8) * 0.008;

    const piscando = tempo % 3.7 < 0.12;
    for (const olho of olhos) olho.scale.y = piscando ? OLHO_ABERTO * 0.1 : OLHO_ABERTO;

    const [alto, giro, largura, aberta, curva] = ROSTOS[expressaoAtual];
    arco.visible = curva !== 0 && !falando;
    arco.scale.set(1, curva || 1, 1);
    boca.visible = !arco.visible;
    boca.scale.set(largura, falando ? 0.35 + Math.abs(Math.sin(tempo * 11)) * 0.7 : aberta, 0.3);
    sobrancelhas.forEach((m, i) => {
      const s = i ? 1 : -1;
      m.position.y = SOBRANCELHA + alto + (expressaoAtual === 'pensando' && i ? 0.014 : 0); // uma mais alta que a outra
      m.rotation.z = -s * giro;
    });

    // Levanta o braço para fora do corpo (sinal do lado).
    for (const { s, braco } of lados) {
      const alto = s < 0 ? pose.direito : pose.esquerdo;
      braco.rotation.z = s * (BRACO_ABERTO + (BRACO_NO_ALTO - BRACO_ABERTO) * alto);
      if (alto) braco.rotation.x *= 1 - alto;
    }
    if (pose.aceno) {
      const aberto = BRACO_NO_ALTO + Math.sin(pose.t * 12) * 0.3;
      direito.braco.rotation.z = direito.s * (BRACO_ABERTO + (aberto - BRACO_ABERTO) * pose.aceno);
      direito.braco.rotation.x *= 1 - pose.aceno; // sem o balanço do passo
    }

    olhar(dt);
  }
  atualizar(0);

  return {
    raiz,
    altura: a.altura,
    apoios,
    andar(v) { velocidade = v; },
    olharPara(alvo) { alvoDoOlhar = alvo; },
    falar(ativo) { falando = ativo; },
    gesto: gestos.iniciar,
    expressao(nome) { expressaoAtual = Object.hasOwn(ROSTOS, nome) ? nome : 'neutra'; },
    assentar() {}, // só o corpo .vrm precisa
    atualizar,
    descartar() {
      raiz.removeFromParent();
      raiz.traverse((o) => { if (o.userData.propria) o.geometry.dispose(); });
      for (const m of [...materiais.values(), branco, labio, sombra.material]) m.dispose();
      sombra.geometry.dispose();
    },
  };
}
