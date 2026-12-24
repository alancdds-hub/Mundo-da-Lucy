// Impede o visitante de atravessar objetos, no plano do chão (x, z).
// Formatos de colisor:
//   círculo:   { x, z, raio }
//   retângulo: { x, z, largura, fundo }  (x, z no centro, sem rotação)

const RAIO_VISITANTE = 0.35;
const PASSO_MAXIMO = 0.2; // metros; passos curtos para não pular um obstáculo

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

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

function sairDoRetangulo(p, { x, z, largura, fundo }) {
  const meiaL = largura / 2;
  const meioF = fundo / 2;
  const dx = p.x - x;
  const dz = p.z - z;

  if (Math.abs(dx) >= meiaL || Math.abs(dz) >= meioF) {
    // Do lado de fora: afasta do ponto mais próximo (a quina fica arredondada).
    sairDoCirculo(p, x + limitar(dx, -meiaL, meiaL), z + limitar(dz, -meioF, meioF), RAIO_VISITANTE);
  } else if (meiaL - Math.abs(dx) < meioF - Math.abs(dz)) {
    p.x = x + (Math.sign(dx) || 1) * (meiaL + RAIO_VISITANTE);
  } else {
    p.z = z + (Math.sign(dz) || 1) * (meioF + RAIO_VISITANTE);
  }
}

// limite: distância máxima do centro até onde o visitante chega (a cerca).
export function criarColisao({ limite, colisores }) {
  // Anda (dx, dz) a partir de p, deslizando nos obstáculos.
  function mover(p, dx, dz) {
    const passos = Math.ceil(Math.hypot(dx, dz) / PASSO_MAXIMO);
    for (let i = 0; i < passos; i++) {
      p.x += dx / passos;
      p.z += dz / passos;
      for (const c of colisores) {
        if (c.raio === undefined) sairDoRetangulo(p, c);
        else sairDoCirculo(p, c.x, c.z, c.raio + RAIO_VISITANTE);
      }
      p.x = limitar(p.x, -limite, limite);
      p.z = limitar(p.z, -limite, limite);
    }
  }

  return { mover };
}
