// Caminho por pontos de passagem em volta dos obstáculos (poucos obstáculos: não precisa de malha).
const FOLGA = 0.25; // metros além do corpo, para passar sem raspar

function dentro(c, x, z, raio) {
  if (c.raio !== undefined) return Math.hypot(x - c.x, z - c.z) < c.raio + raio;
  const dx = Math.max(Math.abs(x - c.x) - c.largura / 2, 0);
  const dz = Math.max(Math.abs(z - c.z) - c.fundo / 2, 0);
  return Math.hypot(dx, dz) < raio;
}

function volta(c, raio) {
  if (c.raio === undefined) {
    const l = c.largura / 2 + raio;
    const f = c.fundo / 2 + raio;
    return [[-l, -f], [l, -f], [l, f], [-l, f]].map(([x, z]) => ({ x: c.x + x, z: c.z + z }));
  }
  const r = (c.raio + raio) / Math.cos(Math.PI / 8); // 8 pontos; a linha entre vizinhos não corta o círculo
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r };
  });
}

// Devolve a lista de pontos até o destino (sem o início), ou null se não houver caminho.
export function acharCaminho(inicio, destino, colisores, limite, raio = 0.35) {
  const cabe = (x, z) =>
    Math.abs(x) <= limite && Math.abs(z) <= limite && !colisores.some((c) => dentro(c, x, z, raio));
  const livre = (a, b) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.15));
    for (let i = 1; i <= n; i++) {
      if (!cabe(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false;
    }
    return true;
  };
  if (!cabe(destino.x, destino.z)) return null;
  const voltas = colisores.flatMap((c) => volta(c, raio + FOLGA)).filter((p) => cabe(p.x, p.z));
  const pontos = [inicio, destino, ...voltas];

  // Menor caminho (Dijkstra): pontos[0] é o início e pontos[1], o destino.
  const custo = pontos.map(() => Infinity);
  const anterior = pontos.map(() => -1);
  const feito = pontos.map(() => false);
  custo[0] = 0;
  for (;;) {
    let i = -1;
    for (let k = 0; k < pontos.length; k++) {
      if (!feito[k] && custo[k] < Infinity && (i < 0 || custo[k] < custo[i])) i = k;
    }
    if (i < 0) return null;
    if (i === 1) break;
    feito[i] = true;
    for (let k = 1; k < pontos.length; k++) {
      if (feito[k]) continue;
      const c = custo[i] + Math.hypot(pontos[k].x - pontos[i].x, pontos[k].z - pontos[i].z);
      if (c < custo[k] && livre(pontos[i], pontos[k])) {
        custo[k] = c;
        anterior[k] = i;
      }
    }
  }
  const rota = [];
  for (let i = 1; i > 0; i = anterior[i]) rota.unshift({ x: pontos[i].x, z: pontos[i].z });
  return rota;
}

// Primeiro lugar em volta do alvo com caminho, começando pelo lado de quem vem.
// Devolve { ponto, rota }, ou null se nenhum dos 12 servir.
export function lugarPerto(de, alvo, colisores, limite, raio, distancia = 1.2) {
  const lado = Math.atan2(de.x - alvo.x, de.z - alvo.z);
  for (let i = 0; i < 12; i++) {
    const a = lado + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 6; // 0, +30°, -30°, +60°…
    const ponto = { x: alvo.x + Math.sin(a) * distancia, z: alvo.z + Math.cos(a) * distancia };
    const rota = acharCaminho(de, ponto, colisores, limite, raio);
    if (rota) return { ponto, rota };
  }
  return null;
}
