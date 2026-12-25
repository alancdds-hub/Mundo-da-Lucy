// Seguir alguém que se mexe em outro navegador, com notícias que chegam poucas vezes por segundo.
import { suavizar, suavizarAngulo } from './numeros.js';

const SALTO = 3; // metros; longe demais para andar até lá: aparece no lugar
const ADIVINHA = 0.3; // segundos seguindo em frente sem notícia nova

// Leva "posicao" para onde a pessoa está, com notícias que chegam poucas vezes por segundo.
export function criarSeguidor(posicao, giroInicial = 0) {
  const alvo = { x: posicao.x, z: posicao.z, giro: giroInicial, v: 0 };
  let desde = Infinity;
  let giro = giroInicial;

  function noticia({ x, z, giro: g, v }) {
    Object.assign(alvo, { x, z, giro: g, v });
    desde = 0;
    if (Math.hypot(x - posicao.x, z - posicao.z) < SALTO) return;
    posicao.x = x;
    posicao.z = z;
    giro = g;
  }

  // Devolve { giro, v } para o corpo.
  function atualizar(dt) {
    desde += dt;
    if (alvo.v > 0 && desde < ADIVINHA) { // continua andando até a próxima notícia, para não dar soquinhos
      alvo.x += Math.sin(alvo.giro) * alvo.v * dt;
      alvo.z += Math.cos(alvo.giro) * alvo.v * dt;
    } else if (desde > 1) alvo.v = 0;
    posicao.x = suavizar(posicao.x, alvo.x, 12, dt);
    posicao.z = suavizar(posicao.z, alvo.z, 12, dt);
    giro = suavizarAngulo(giro, alvo.giro, 12, dt);
    return { giro, v: alvo.v };
  }

  return { noticia, atualizar };
}
