// Um personagem do jardim: ficha + corpo + mente (contrato "Muse").
import * as THREE from 'three';
import { limitar, suavizarAngulo } from '../comum/numeros.js';
import { VELOCIDADE_DO_MUSE } from '../config.js';
import { criarCorpo, carregarModelo } from './corpo.js';
import { criarPlaca } from './placa.js';
import { criarPasseio } from './passeio.js';
import { criarSeguidor } from '../comum/seguidor.js';
import { criarMenteFalas } from '../mentes/falas.js';
import { limparPedido, mensagem } from '../mentes/mensagens.js';

const RAIO = 0.4;
const ATE_ONDE_A_MENTE_MANDA = 14; // metros do centro
const DISTANCIA_DO_OLHAR = 5; // metros
const ALTURA_DOS_OLHOS = 0.82; // fração da altura
const INTERVALO_DA_PLACA = 250; // ms: no máximo 4 atualizações por segundo
const PLACA_INTEIRA = 5; // metros da câmera; mais perto, ela encolhe
const SEGUNDOS_POR_LETRA = 0.055; // quanto a boca mexe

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

// Sem mente (arquivo que não abriu, visita sem chave) o Muse só passeia e faz gestos.
async function criarMente(ficha, pasta, enviar, { ponte, falasFixas }) {
  if (ficha.mente.tipo === 'ligada') {
    if (ponte) return ponte.mente(ficha.id, enviar);
    // Com a ponte no ar, ninguém fala no lugar da Muse de verdade.
    if (!falasFixas || ficha.mente.reserva !== 'falas') return null;
  }
  try {
    const resposta = await fetch(new URL('falas.json', pasta));
    if (!resposta.ok) throw new Error(`não abriu (${resposta.status})`);
    return criarMenteFalas(await resposta.json(), enviar);
  } catch (erro) {
    console.error(`muses/${ficha.id}/falas.json: ${erro.message}`);
    return null;
  }
}

// ponte: a ligação com as Muses de verdade, ou null. falasFixas: pode usar falas.json enquanto a ponte não existe.
export async function criarMuse({
  ficha, pasta, colisao, aoFalar, aoPensar, ponte = null, falasFixas = true, lugares = {},
}) {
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

  const corpoParado = () => muse.corpo.andar(0);
  let falaResta = 0; // segundos de boca mexendo
  let deLonge = null; // quando outro navegador manda no corpo dela
  let visita = null; // o visitante, para "ir para perto da visita"

  const passeio = criarPasseio({
    colisao, posicao, colisor, raio: RAIO,
    aoMudar(velocidade) {
      muse.estado = velocidade > 0 ? 'andando' : 'parado';
      muse.corpo.andar(velocidade);
    },
    aoVirar(angulo) { rumo = angulo; },
    aoChegar(visitante) {
      virarPara(visitante.posicao);
      avisar(mensagem('chegou'));
    },
  });
  const { irPara, irPertoDe, parar } = passeio;

  // O que a mente pede.
  // para: id de com quem ela fala, quando é outra Muse.
  function executar(pedido, para = null) {
    const { corpo } = muse;
    if (deLonge && (pedido.tipo === 'ir' || pedido.tipo === 'parar')) return; // quem manda no corpo é o outro navegador
    if (pedido.tipo === 'falar') {
      falaResta = limitar(pedido.texto.length * SEGUNDOS_POR_LETRA, 1.2, 6);
      corpo.falar(true);
      aoFalar?.(muse, pedido.texto, falaResta, para);
    } else if (pedido.tipo === 'pensando') {
      // Uma fala nova corta a anterior, senão o fim dela desfaz a cara de pensar.
      if (pedido.ativo) {
        falaResta = 0;
        corpo.falar(false);
      }
      corpo.expressao(pedido.ativo ? 'pensando' : 'neutra');
      aoPensar?.(muse, pedido.ativo);
    } else if (pedido.tipo === 'ir') {
      if (pedido.lugar === 'visita') visita && irPertoDe(visita.posicao);
      else {
        const ponto = pedido.lugar ? Object.hasOwn(lugares, pedido.lugar) && lugares[pedido.lugar] : pedido;
        // Lugar ocupado (a outra já está lá): fica ao lado.
        if (ponto && Math.hypot(ponto.x, ponto.z) <= ATE_ONDE_A_MENTE_MANDA) irPara(ponto) || irPertoDe(ponto);
      }
    } else if (pedido.tipo === 'parar') parar();
    else if (pedido.tipo === 'gesto') corpo.gesto(pedido.nome);
    else if (pedido.tipo === 'expressao') corpo.expressao(pedido.nome);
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
    visita = visitante;
    if (deLonge) {
      const { giro, v } = deLonge.atualizar(dt);
      muse.estado = v > 0 ? 'andando' : 'parado';
      rumo = giro;
      corpo.andar(v);
      colisor.x = posicao.x;
      colisor.z = posicao.z;
    } else if (muse.estado === 'andando') passeio.atualizar(dt, visitante);
    corpo.raiz.position.copy(posicao);
    corpo.raiz.rotation.y = suavizarAngulo(corpo.raiz.rotation.y, rumo, 8, dt);
    const { x: vx, z: vz } = visitante.posicao;
    if (Math.hypot(vx - posicao.x, vz - posicao.z) < DISTANCIA_DO_OLHAR) {
      corpo.olharPara(olhos.set(vx, visitante.corpo.altura * ALTURA_DOS_OLHOS, vz));
    } else corpo.olharPara(null);
    if (falaResta > 0) {
      falaResta -= dt;
      if (falaResta <= 0) {
        corpo.falar(false);
        corpo.expressao('neutra');
      }
    }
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

  // Troca as cores do boneco por uma das roupas da ficha. Modelo .vrm tem a roupa dele: não muda.
  function vestirRoupa(numero) {
    const roupa = ficha.roupas[numero];
    if (!roupa || ficha.modelo) return;
    trocarCorpo(criarCorpo({ ...ficha, boneco: { ...ficha.boneco, ...roupa.boneco } }));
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
    id: ficha.id, nome: ficha.nome, artigo: ficha.artigo, corpo, posicao, colisor, estado: 'parado',
    temMente: false, executar, avisar, irPara, irPertoDe, parar, virarPara, atualizar,
    // De perto a placa encolhe, para não cobrir a tela.
    roupas: ficha.modelo ? [] : ficha.roupas,
    vestirRoupa,
    // Lugar que veio de outro navegador, ou null para voltar a andar por conta deste.
    seguirDeLonge(onde) {
      if (!onde) {
        deLonge = null;
        muse.estado = 'parado';
        corpoParado();
        return;
      }
      if (!deLonge) {
        parar();
        deLonge = criarSeguidor(posicao, rumo);
      }
      deLonge.noticia(onde);
    },
    get velocidade() { return muse.estado === 'andando' ? VELOCIDADE_DO_MUSE : 0; },
    // A mente está do outro lado agora? Falas fixas estão sempre.
    get ligada() { return mente !== null && (mente.ligada ?? true); },
    // 💤 ao lado do nome: o corpo está no jardim, a mente não.
    mostrarSono(sim) { placa.userData.escrever(sim ? `${ficha.nome} 💤` : ficha.nome); },
    mostrarPlaca(sim, distancia = PLACA_INTEIRA) {
      placa.visible = sim;
      placa.scale.set(0.8, 0.3, 1).multiplyScalar(limitar(distancia / PLACA_INTEIRA, 0.4, 1));
    },
  };
  const mente = await criarMente(ficha, pasta, (m, para) => {
    const pedido = limparPedido(m);
    if (pedido) executar(pedido, para);
  }, { ponte, falasFixas });
  muse.temMente = mente !== null && (mente.conversa ?? true);
  if (ficha.modelo) fila = fila.then(trazerModelo);
  return muse;
}
