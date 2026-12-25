// Os gestos valem para qualquer corpo: aqui ficam o tempo e a pose; cada corpo aplica nos seus ossos.
import { limitar } from './numeros.js';

export const DURACAO = { acenar: 1.6, pular: 0.7, dancar: 6 };
const ALTURA_DO_PULO = 0.45; // metros
const ENTRADA = 0.15; // segundos para o braço subir e descer sem tranco
const INICIO_DA_VOLTA = 2.25;
const DURACAO_DA_VOLTA = 1.5; // no meio da dança

export function criarGestos() {
  let atual = null;
  let t = 0;
  // Reaproveitada a cada quadro. Braços de 0 (junto do corpo) a 1 (no alto).
  const pose = { nome: null, t: 0, altura: 0, agachar: 0, lado: 0, giro: 0, esquerdo: 0, direito: 0, aceno: 0 };

  // Um gesto por vez: o novo substitui o atual. Nome desconhecido: ignora.
  function iniciar(nome) {
    if (!Object.hasOwn(DURACAO, nome)) return;
    atual = nome;
    t = 0;
  }

  function atualizar(dt, andando) {
    if (atual) t += dt;
    if (atual && (t >= DURACAO[atual] || (andando && atual === 'dancar'))) atual = null;
    pose.nome = atual;
    pose.t = atual ? t : 0;
    pose.altura = pose.agachar = pose.lado = pose.giro = pose.esquerdo = pose.direito = pose.aceno = 0;
    if (!atual) return pose;
    const forca = limitar(Math.min(t, DURACAO[atual] - t) / ENTRADA, 0, 1);

    if (atual === 'acenar') pose.aceno = forca;
    else if (atual === 'pular') {
      const u = t / DURACAO.pular;
      pose.altura = ALTURA_DO_PULO * 4 * u * (1 - u);
      // Joelhos dobram na saída e na chegada.
      if (u < 0.2) pose.agachar = Math.sin((Math.PI * u) / 0.2);
      else if (u > 0.8) pose.agachar = Math.sin((Math.PI * (u - 0.8)) / 0.2);
      pose.esquerdo = pose.direito = Math.min(Math.sin(Math.PI * u) * 1.6, 1);
    } else {
      // Ida e volta por segundo: duas batidas.
      pose.lado = Math.sin(t * Math.PI * 2) * forca;
      pose.esquerdo = Math.max(0, pose.lado);
      pose.direito = Math.max(0, -pose.lado);
      const volta = limitar((t - INICIO_DA_VOLTA) / DURACAO_DA_VOLTA, 0, 1);
      pose.giro = volta * volta * (3 - 2 * volta) * Math.PI * 2;
    }
    return pose;
  }

  return { iniciar, atualizar };
}
