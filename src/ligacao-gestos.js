// Liga os botões e as teclas 1, 2 e 3 aos gestos: o visitante faz e o Muse por perto responde.
// Muse que vive na ponte responde por lá (conforme a reação que ela escolheu), igual em todas as telas.
import { criarBotoesDeGesto } from './interface/botoes.js';

const PERTO = 5; // metros: só responde quem está a menos que isto
const ESPERA = 0.6; // segundos até a resposta
const DISTANCIA_DA_CAMERA = 3.4;
const TECLAS = {
  Digit1: 'acenar', Digit2: 'dancar', Digit3: 'pular',
  Numpad1: 'acenar', Numpad2: 'dancar', Numpad3: 'pular',
};

// aoFazer(gesto, muse): o visitante fez um gesto; muse é quem está por perto, ou null.
// naPonte(muse): o corpo dela é da ponte agora?
export function criarLigacaoDosGestos({ muses, visitante, camera, conversaAberta, aoFazer = () => {}, naPonte = () => false }) {
  let quem = null; // o Muse que vai responder
  let gesto = null;
  let falta = 0;

  const distancia = (muse) => Math.hypot(muse.posicao.x - visitante.posicao.x, muse.posicao.z - visitante.posicao.z);

  function fazer(nome) {
    if (nome === 'dancar') visitante.parar(); // andar cancela a dança
    visitante.corpo.gesto(nome);
    quem = null;
    for (const muse of muses) if (distancia(muse) < (quem ? distancia(quem) : PERTO)) quem = muse;
    gesto = nome;
    falta = ESPERA;
    aoFazer(nome, quem);
    if (quem && naPonte(quem)) quem = null;
  }

  const botoes = criarBotoesDeGesto({
    aoGesto: fazer,
    aoOlhar() {
      camera.aproximar(camera.primeiraPessoa ? DISTANCIA_DA_CAMERA : -Infinity);
    },
  });

  window.addEventListener('keydown', (e) => {
    if (!TECLAS[e.code] || e.repeat || e.ctrlKey || e.metaKey || e.altKey || conversaAberta()) return;
    fazer(TECLAS[e.code]);
  });

  function atualizar(dt) {
    botoes.mostrar(!conversaAberta());
    if (!quem) return;
    falta -= dt;
    if (falta > 0) return;
    if (gesto === 'dancar') quem.parar();
    quem.corpo.gesto(gesto);
    quem = null;
  }

  return { atualizar };
}
