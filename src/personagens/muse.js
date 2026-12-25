// Um personagem do jardim: ficha + corpo (contrato "Muse"). A mente entra na P3.1.
import * as THREE from 'three';
import { suavizarAngulo } from '../comum/numeros.js';
import { criarCorpo } from './corpo.js';
import { criarPlaca } from './placa.js';

const RAIO = 0.4;
const DISTANCIA_DO_OLHAR = 5; // metros
const ALTURA_DOS_OLHOS = 0.82; // fração da altura

export async function criarMuse({ ficha, pasta, colisao }) {
  const corpo = await criarCorpo(ficha, pasta);
  const { x, z, giro } = ficha.entrada;
  const posicao = corpo.raiz.position;
  posicao.set(x, 0, z);
  corpo.raiz.rotation.y = giro;
  corpo.assentar();
  const colisor = colisao.adicionar({ x, z, raio: RAIO });

  const placa = criarPlaca(ficha.nome);
  placa.position.y = ficha.altura + 0.3;
  corpo.raiz.add(placa);

  let rumo = giro;
  const olhos = new THREE.Vector3();

  function virarPara(ponto) {
    rumo = Math.atan2(ponto.x - posicao.x, ponto.z - posicao.z);
  }

  function atualizar(dt, visitante) {
    corpo.raiz.rotation.y = suavizarAngulo(corpo.raiz.rotation.y, rumo, 8, dt);
    const { x: vx, z: vz } = visitante.posicao;
    if (Math.hypot(vx - posicao.x, vz - posicao.z) < DISTANCIA_DO_OLHAR) {
      corpo.olharPara(olhos.set(vx, visitante.corpo.altura * ALTURA_DOS_OLHOS, vz));
    } else corpo.olharPara(null);
    corpo.atualizar(dt);
  }

  return { id: ficha.id, nome: ficha.nome, corpo, posicao, colisor, estado: 'parado', virarPara, atualizar };
}
