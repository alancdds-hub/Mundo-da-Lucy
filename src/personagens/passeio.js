// Um Muse andando sozinho: escolhe o caminho, segue e desiste se travar.
import { acharCaminho, lugarPerto } from './caminho.js';
import { criarRota } from '../comum/rota.js';
import { VELOCIDADE_DO_MUSE } from '../config.js';

// aoMudar(velocidade): começou (> 0) ou parou (0). aoVirar(angulo): para onde está indo.
export function criarPasseio({ colisao, posicao, colisor, raio, aoMudar, aoVirar, aoChegar }) {
  const rota = criarRota({
    posicao, colisao, velocidade: VELOCIDADE_DO_MUSE, opcoes: { raio, ignorar: colisor },
  });
  let destino = null;
  let refez = false;
  let andando = false;

  const obstaculos = () => colisao.colisores.filter((c) => c !== colisor);
  const caminhoAte = (ponto) => acharCaminho(posicao, ponto, obstaculos(), colisao.limite, raio);

  function seguir(pontos) {
    rota.seguir(pontos);
    andando = true;
    aoMudar(VELOCIDADE_DO_MUSE);
  }

  function irPara(ponto) {
    const pontos = caminhoAte(ponto);
    if (!pontos) return false;
    destino = { x: ponto.x, z: ponto.z };
    refez = false;
    seguir(pontos);
    return true;
  }

  // Vai para um lugar ao lado do alvo (quem chamou).
  function irPertoDe(alvo) {
    const lugar = lugarPerto(posicao, alvo, obstaculos(), colisao.limite, raio);
    return lugar !== null && irPara(lugar.ponto);
  }

  function parar() {
    if (!andando) return;
    andando = false;
    rota.parar();
    aoMudar(0);
  }

  function atualizar(dt, visitante) {
    const situacao = rota.andar(dt);
    colisor.x = posicao.x;
    colisor.z = posicao.z;
    if (situacao === 'andando') {
      aoVirar(Math.atan2(rota.passo.x, rota.passo.z));
    } else if (situacao === 'chegou') {
      parar();
      aoChegar(visitante);
    } else if (situacao === 'travou') {
      // Uma nova tentativa, com todos onde estão agora.
      const pontos = !refez && caminhoAte(destino);
      refez = true;
      if (pontos) seguir(pontos);
      else parar();
    }
  }

  return { irPara, irPertoDe, parar, atualizar };
}
