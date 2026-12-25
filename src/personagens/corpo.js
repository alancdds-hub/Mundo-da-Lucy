// Escolhe o corpo pela ficha e veste os acessórios. O boneco vem na hora; o .vrm, depois.
import * as THREE from 'three';
import { criarBoneco } from './boneco.js';
import { criarAcessorio } from './acessorios.js';
import { achatar } from '../comum/formas.js';

// Cabeça de modelo .vrm comum, para a ficha que não traz "ajusteDoModelo". Em metros.
const AJUSTE = { raioCabeca: 0.115, centroCabeca: [0, 0.07, 0.01] };

export function criarCorpo(ficha) {
  const corpo = criarBoneco({ ...ficha.boneco, altura: ficha.altura });
  vestir(corpo, ficha);
  return corpo;
}

// A biblioteca de VRM só é baixada aqui, quando alguma ficha tem modelo.
export async function carregarModelo(ficha, pasta, progresso) {
  const { criarCorpoVrm } = await import('./corpo-vrm.js');
  const corpo = await criarCorpoVrm({ url: new URL(ficha.modelo, pasta).href, altura: ficha.altura, progresso });
  try {
    // O apoio do modelo é em metros; os acessórios da cabeça são medidos para raio 1.
    const { raioCabeca, centroCabeca } = { ...AJUSTE, ...ficha.ajusteDoModelo };
    let cabeca = null;
    if (corpo.apoios.cabeca) {
      cabeca = new THREE.Group();
      cabeca.position.set(...centroCabeca);
      cabeca.scale.setScalar(raioCabeca);
      corpo.apoios.cabeca.add(cabeca);
    }
    vestir({ apoios: { ...corpo.apoios, cabeca } }, ficha, 'vrm');
  } catch (erro) {
    corpo.descartar();
    throw erro;
  }
  return corpo;
}

// "so": "boneco" marca o que o modelo pronto já traz (o cabelo, por exemplo).
export function vestir(corpo, ficha, tipoDeCorpo = 'boneco') {
  for (const { tipo, apoio, cor, so, posicao = [0, 0, 0], giro = [0, 0, 0], escala = 1 } of ficha.acessorios) {
    if (so && so !== tipoDeCorpo) continue;
    const onde = corpo.apoios[apoio];
    if (!onde) {
      console.warn(`acessório ${tipo}: apoio desconhecido ${apoio}`);
      continue;
    }
    const peca = criarAcessorio(tipo, cor);
    if (!peca) continue;
    peca.position.set(...posicao);
    peca.rotation.set(...giro);
    peca.scale.setScalar(escala);
    onde.add(peca);
  }
  for (const apoio of Object.values(corpo.apoios)) if (apoio) achatar(apoio);
}
