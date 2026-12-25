// Impede o visitante de atravessar objetos, no plano do chão (x, z).
// Formatos de colisor:
//   círculo:   { x, z, raio }
//   retângulo: { x, z, largura, fundo }  (x, z no centro, sem rotação)

import { limitar } from '../comum/numeros.js';

const RAIO_PADRAO = 0.35; // o do visitante
const PASSO_MAXIMO = 0.2; // metros; passos curtos para não pular um obstáculo
// Reaproveitado: mover() roda a cada quadro e não deve criar objetos.
const SEM_OPCOES = {};

// Empurra p para fora do círculo pelo caminho mais curto.
function sairDoCirculo(p, x, z, raio) {
  const dx = p.x - x;
  const dz = p.z - z;
  const d = Math.hypot(dx, dz);
  if (d >= raio) return;
  if (d === 0) {
    p.z = z + raio;
    return;
  }
  p.x = x + (dx / d) * raio;
  p.z = z + (dz / d) * raio;
}

function sairDoRetangulo(p, { x, z, largura, fundo }, raio) {
  const meiaL = largura / 2;
  const meioF = fundo / 2;
  const dx = p.x - x;
  const dz = p.z - z;

  if (Math.abs(dx) >= meiaL || Math.abs(dz) >= meioF) {
    // Do lado de fora: afasta do ponto mais próximo (a quina fica arredondada).
    sairDoCirculo(p, x + limitar(dx, -meiaL, meiaL), z + limitar(dz, -meioF, meioF), raio);
  } else if (meiaL - Math.abs(dx) < meioF - Math.abs(dz)) {
    p.x = x + (Math.sign(dx) || 1) * (meiaL + raio);
  } else {
    p.z = z + (Math.sign(dz) || 1) * (meioF + raio);
  }
}

// limite: distância máxima do centro até onde se chega (a cerca).
export function criarColisao({ limite, colisores: iniciais = [] }) {
  // A lista é copiada; cada colisor é o próprio objeto, então mudar colisor.x move o obstáculo.
  const colisores = [...iniciais];

  function adicionar(colisor) {
    colisores.push(colisor);
    return colisor;
  }

  function remover(colisor) {
    const i = colisores.indexOf(colisor);
    if (i >= 0) colisores.splice(i, 1);
  }

  // Anda (dx, dz) a partir de p, deslizando nos obstáculos.
  // raio: o de quem anda. ignorar: o colisor dele mesmo.
  function mover(p, dx, dz, opcoes = SEM_OPCOES) {
    const { raio = RAIO_PADRAO, ignorar = null } = opcoes;
    const passos = Math.ceil(Math.hypot(dx, dz) / PASSO_MAXIMO);
    for (let i = 0; i < passos; i++) {
      p.x += dx / passos;
      p.z += dz / passos;
      for (const c of colisores) {
        if (c === ignorar) continue;
        if (c.raio === undefined) sairDoRetangulo(p, c, raio);
        else sairDoCirculo(p, c.x, c.z, c.raio + raio);
      }
      p.x = limitar(p.x, -limite, limite);
      p.z = limitar(p.z, -limite, limite);
    }
  }

  return { mover, adicionar, remover, colisores, limite };
}
