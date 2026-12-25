// Leva alguém por uma lista de pontos, deslizando na colisão, e percebe quando travou.
const CHEGOU = 0.1; // metros
const AVANCO_MINIMO = 0.15; // metros…
const JANELA = 1; // …por segundo; menos que isso, travou

// posicao: { x, z } que será movida. opcoes: as de colisao.mover.
export function criarRota({ posicao, colisao, opcoes, velocidade }) {
  let pontos = null;
  let proximo = 0;
  let tempo = 0;
  let marcaX = 0;
  let marcaZ = 0;
  const passo = { x: 0, z: 0 }; // direção do último movimento, para virar o corpo

  function reiniciarJanela() {
    tempo = 0;
    marcaX = posicao.x;
    marcaZ = posicao.z;
  }

  function seguir(lista) {
    pontos = lista;
    proximo = 0;
    reiniciarJanela();
  }

  function parar() {
    pontos = null;
  }

  // Devolve 'parado', 'andando', 'chegou' ou 'travou'. Nos dois últimos a rota acaba.
  function andar(dt) {
    if (!pontos) return 'parado';
    while (proximo < pontos.length && Math.hypot(pontos[proximo].x - posicao.x, pontos[proximo].z - posicao.z) < CHEGOU) proximo++;
    if (proximo === pontos.length) {
      pontos = null;
      return 'chegou';
    }
    const dx = pontos[proximo].x - posicao.x;
    const dz = pontos[proximo].z - posicao.z;
    const falta = Math.hypot(dx, dz);
    const anda = Math.min(velocidade * dt, falta); // não passa do ponto
    passo.x = (dx / falta) * anda;
    passo.z = (dz / falta) * anda;
    colisao.mover(posicao, passo.x, passo.z, opcoes);
    tempo += dt;
    if (tempo >= JANELA) {
      if (Math.hypot(posicao.x - marcaX, posicao.z - marcaZ) < AVANCO_MINIMO * tempo) {
        pontos = null;
        return 'travou';
      }
      reiniciarJanela();
    }
    return 'andando';
  }

  return { seguir, parar, andar, passo, get ativa() { return pontos !== null; } };
}
