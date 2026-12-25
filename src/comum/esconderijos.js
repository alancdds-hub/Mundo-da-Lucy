// Onde ficam os corações de cada dia. Sem three: roda também no teste em Node.
import { sorteador } from './numeros.js';

export const QUANTOS = 8;
const ENTRE_ELES = 4; // metros, no mínimo
const LIMITE = 13;

// Lugares do dia: longe uns dos outros e de tudo em que se esbarra.
export function lugaresDoDia(semente, colisores) {
  const sortear = sorteador(semente);
  const lugares = [];
  for (let tentativa = 0; lugares.length < QUANTOS && tentativa < 5000; tentativa++) {
    const x = (sortear() * 2 - 1) * LIMITE;
    const z = (sortear() * 2 - 1) * LIMITE;
    const livre = colisores.every((c) => (c.raio !== undefined
      ? Math.hypot(x - c.x, z - c.z) > c.raio + 0.8
      : Math.abs(x - c.x) > c.largura / 2 + 0.8 || Math.abs(z - c.z) > c.fundo / 2 + 0.8));
    if (livre && lugares.every((l) => Math.hypot(x - l.x, z - l.z) > ENTRE_ELES)) lugares.push({ x, z });
  }
  return lugares;
}
