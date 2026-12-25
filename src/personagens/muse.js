// Um personagem do jardim: ficha + corpo + mente (contrato "Muse").
import * as THREE from 'three';
import { suavizarAngulo } from '../comum/numeros.js';
import { criarCorpo, carregarModelo } from './corpo.js';
import { criarPlaca } from './placa.js';
import { criarMenteFalas } from '../mentes/falas.js';
import { limparPedido } from '../mentes/mensagens.js';

const RAIO = 0.4;
const DISTANCIA_DO_OLHAR = 5; // metros
const ALTURA_DOS_OLHOS = 0.82; // fração da altura
const INTERVALO_DA_PLACA = 250; // ms: no máximo 4 atualizações por segundo

let fila = Promise.resolve(); // um modelo baixando de cada vez, na ordem em que os Muses chegam

// Anota o que está valendo no corpo, para repetir no corpo novo quando o modelo chegar.
function anotar(corpo, vale) {
  for (const nome of ['andar', 'olharPara', 'falar', 'expressao']) {
    const original = corpo[nome];
    corpo[nome] = (...valores) => {
      vale[nome] = valores;
      original(...valores);
    };
  }
  return corpo;
}

// Sem mente (arquivo que não abriu, tipo ainda não construído) o Muse só passeia.
async function criarMente(ficha, pasta, enviar) {
  if (ficha.mente.tipo !== 'falas') return null;
  try {
    const resposta = await fetch(new URL('falas.json', pasta));
    if (!resposta.ok) throw new Error(`não abriu (${resposta.status})`);
    return criarMenteFalas(await resposta.json(), enviar);
  } catch (erro) {
    console.error(`muses/${ficha.id}/falas.json: ${erro.message}`);
    return null;
  }
}

export async function criarMuse({ ficha, pasta, colisao, aoFalar, aoPensar }) {
  const vale = {};
  const corpo = anotar(criarCorpo(ficha), vale);
  const { x, z, giro } = ficha.entrada;
  const posicao = new THREE.Vector3(x, 0, z); // do Muse: o corpo só copia
  corpo.raiz.position.copy(posicao);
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

  // O que a mente pede. Gesto, expressão e andar entram nas próximas partes.
  function executar(pedido) {
    if (pedido.tipo === 'falar') aoFalar?.(muse, pedido.texto);
    else if (pedido.tipo === 'pensando') aoPensar?.(muse, pedido.ativo);
  }

  // Um erro nas falas não pode parar o laço que desenha o jardim.
  function avisar(aviso) {
    try {
      mente?.receber(aviso);
    } catch (erro) {
      console.error(`muses/${ficha.id}: a mente falhou`, erro);
    }
  }

  function atualizar(dt, visitante) {
    const { corpo } = muse;
    corpo.raiz.position.copy(posicao);
    corpo.raiz.rotation.y = suavizarAngulo(corpo.raiz.rotation.y, rumo, 8, dt);
    const { x: vx, z: vz } = visitante.posicao;
    if (Math.hypot(vx - posicao.x, vz - posicao.z) < DISTANCIA_DO_OLHAR) {
      corpo.olharPara(olhos.set(vx, visitante.corpo.altura * ALTURA_DOS_OLHOS, vz));
    } else corpo.olharPara(null);
    corpo.atualizar(dt);
  }

  // Põe o novo na cena antes de tirar o velho: o Muse nunca some.
  function trocarCorpo(novo) {
    const velho = muse.corpo;
    novo.raiz.position.copy(posicao);
    novo.raiz.rotation.y = velho.raiz.rotation.y;
    anotar(novo, vale);
    for (const [nome, valores] of Object.entries(vale)) novo[nome](...valores);
    novo.atualizar(0); // sai da posição em T antes do primeiro quadro
    velho.raiz.parent?.add(novo.raiz);
    novo.raiz.add(placa);
    novo.assentar();
    muse.corpo = novo;
    velho.descartar();
  }

  async function trazerModelo() {
    let ultima = -Infinity;
    const progresso = ({ lengthComputable, loaded, total }) => {
      const agora = performance.now();
      if (agora - ultima < INTERVALO_DA_PLACA) return;
      ultima = agora;
      // Com compressão no caminho o total pode vir menor que o baixado: aí não há porcentagem.
      const sabe = lengthComputable && total > 0 && loaded <= total;
      placa.userData.escrever(`${ficha.nome} · ${sabe ? `${Math.floor((loaded / total) * 100)}%` : 'chegando…'}`);
    };
    placa.userData.escrever(`${ficha.nome} · chegando…`);
    try {
      trocarCorpo(await carregarModelo(ficha, pasta, progresso));
    } catch (erro) {
      console.warn(`muses/${ficha.id}: o modelo não entrou, fica o boneco`, erro);
    }
    placa.userData.escrever(ficha.nome);
  }

  const muse = {
    id: ficha.id, nome: ficha.nome, corpo, posicao, colisor, estado: 'parado',
    temMente: false, executar, avisar, virarPara, atualizar,
  };
  const mente = await criarMente(ficha, pasta, (m) => {
    const pedido = limparPedido(m);
    if (pedido) executar(pedido);
  });
  muse.temMente = mente !== null;
  if (ficha.modelo) fila = fila.then(trazerModelo);
  return muse;
}
