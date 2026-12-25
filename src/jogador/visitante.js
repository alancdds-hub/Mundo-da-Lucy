// Posição e corpo de quem visita. O corpo vem de fora (contrato "Corpo").
import { suavizarAngulo } from '../comum/numeros.js';
import { VELOCIDADE } from '../config.js';

export function criarVisitante({ corpo, colisao, x, z }) {
  const posicao = corpo.raiz.position;
  posicao.set(x, 0, z);
  corpo.raiz.rotation.y = Math.PI; // de costas para a câmera, olhando para -z
  const colisor = colisao.adicionar({ x, z, raio: 0.35 });
  const comoAndar = { ignorar: colisor };

  // lado e frente são em relação à câmera, que está girada em "giro".
  function atualizar(dt, lado, frente, giro) {
    const sen = Math.sin(giro);
    const cos = Math.cos(giro);
    const dx = (lado * cos - frente * sen) * VELOCIDADE * dt;
    const dz = -(lado * sen + frente * cos) * VELOCIDADE * dt;
    colisao.mover(posicao, dx, dz, comoAndar);
    colisor.x = posicao.x;
    colisor.z = posicao.z;
    const andou = Math.hypot(lado, frente);
    if (andou > 0.05) corpo.raiz.rotation.y = suavizarAngulo(corpo.raiz.rotation.y, Math.atan2(dx, dz), 12, dt);
    corpo.andar(andou * VELOCIDADE);
  }

  return { posicao, colisor, corpo, atualizar };
}
