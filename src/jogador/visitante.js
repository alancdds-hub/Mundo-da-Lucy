// Posição e corpo de quem visita. O corpo vem de fora (contrato "Corpo").
import { suavizarAngulo } from '../comum/numeros.js';
import { criarRota } from '../comum/rota.js';
import { VELOCIDADE } from '../config.js';

const PASSADA = 0.75; // metros: meia volta da animação das pernas (velocidade * 4,2 rad por metro)

export function criarVisitante({ corpo, colisao, x, z }) {
  const posicao = corpo.raiz.position;
  posicao.set(x, 0, z);
  corpo.raiz.rotation.y = Math.PI; // de costas para a câmera, olhando para -z
  const colisor = colisao.adicionar({ x, z, raio: 0.35 });
  const comoAndar = { ignorar: colisor };
  const rota = criarRota({ posicao, colisao, velocidade: VELOCIDADE, opcoes: comoAndar });
  let olharNoFim = null; // para quem se vira ao chegar
  let velocidade = 0;
  let andado = 0; // metros desde o último passo

  function virar(dx, dz, dt) {
    corpo.raiz.rotation.y = suavizarAngulo(corpo.raiz.rotation.y, Math.atan2(dx, dz), 12, dt);
  }

  // Anda sozinho pelos pontos, até chegar, travar ou alguém tocar nos controles.
  function seguir(pontos, olhar = null) {
    rota.seguir(pontos);
    olharNoFim = olhar;
  }

  function parar() {
    rota.parar();
  }

  function andarSozinho(dt) {
    const situacao = rota.andar(dt);
    colisor.x = posicao.x;
    colisor.z = posicao.z;
    if (situacao === 'andando') {
      virar(rota.passo.x, rota.passo.z, dt);
      velocidade = VELOCIDADE;
      corpo.andar(VELOCIDADE);
      return;
    }
    // Ao chegar, vira de uma vez: depois deste quadro ninguém mais gira o corpo.
    if (situacao === 'chegou' && olharNoFim) {
      corpo.raiz.rotation.y = Math.atan2(olharNoFim.x - posicao.x, olharNoFim.z - posicao.z);
    }
    velocidade = 0;
    corpo.andar(0);
  }

  // lado e frente são em relação à câmera, que está girada em "giro".
  function atualizar(dt, lado, frente, giro) {
    andado += velocidade * dt;
    if (rota.ativa) {
      if (!lado && !frente) return andarSozinho(dt);
      rota.parar();
    }
    const sen = Math.sin(giro);
    const cos = Math.cos(giro);
    const dx = (lado * cos - frente * sen) * VELOCIDADE * dt;
    const dz = -(lado * sen + frente * cos) * VELOCIDADE * dt;
    colisao.mover(posicao, dx, dz, comoAndar);
    colisor.x = posicao.x;
    colisor.z = posicao.z;
    const andou = Math.hypot(lado, frente);
    if (andou > 0.05) virar(dx, dz, dt);
    velocidade = andou > 0.05 ? andou * VELOCIDADE : 0;
    corpo.andar(velocidade);
  }

  return {
    posicao, colisor, corpo, atualizar, seguir, parar,
    get andandoSozinho() { return rota.ativa; },
    // O pé tocou o chão desde a última pergunta? Um passo a cada 0,75 m, no ritmo das pernas.
    pisou() {
      if (andado < PASSADA) return false;
      andado %= PASSADA;
      return true;
    },
    get velocidade() { return +velocidade.toFixed(1); },
  };
}
