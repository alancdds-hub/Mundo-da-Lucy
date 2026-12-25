export const limitar = (v, min, max) => Math.min(max, Math.max(min, v));
// Aproxima "atual" de "alvo" igual em qualquer taxa de quadros. rapidez: ~3 suave, ~12 firme.
export const suavizar = (atual, alvo, rapidez, dt) => atual + (alvo - atual) * (1 - Math.exp(-rapidez * dt));
// O mesmo para ângulos (radianos), pelo lado mais curto.
export function suavizarAngulo(atual, alvo, rapidez, dt) {
  const falta = Math.atan2(Math.sin(alvo - atual), Math.cos(alvo - atual));
  return atual + falta * (1 - Math.exp(-rapidez * dt));
}
