// Teclado, mouse e toque viram intenção: andar, girar e aproximar. Não mexe em câmera nem visitante.
// No toque, a metade esquerda da tela é o joystick e a direita gira a visão.

const GIRO_MOUSE = 0.004; // radianos por pixel
const GIRO_TOQUE = 0.006;
const ZOOM_RODA = 0.004; // metros por unidade da roda do mouse
const RAIO_JOYSTICK = 56; // pixels
const TOQUE_RAPIDO = 300; // ms; e quase sem arrastar
const TOQUE_PARADO = 10; // pixels

// event.code é a posição física da tecla: WASD funciona em qualquer layout.
const TECLAS = {
  KeyW: 'frente', ArrowUp: 'frente',
  KeyS: 'tras', ArrowDown: 'tras',
  KeyA: 'esquerda', ArrowLeft: 'esquerda',
  KeyD: 'direita', ArrowRight: 'direita',
};

export function criarEntrada(tela) {
  const teclas = new Set();
  const joystick = { id: null, origemX: 0, origemY: 0, x: 0, y: 0 };
  const olhar = { id: null, x: 0, y: 0, giro: 0 };
  // Reaproveitado a cada leitura. giroX, giroY e zoom acumulam até alguém ler.
  const intencao = { lado: 0, frente: 0, giroX: 0, giroY: 0, zoom: 0, tocou: false, toque: null };
  const inicios = new Map(); // ponteiro → onde e quando começou
  let toque = null; // toque rápido num ponto da tela, desde a última leitura
  let tocou = false; // tecla de andar ou joystick desde a última leitura, mesmo sem arrastar
  const soma = { giroX: 0, giroY: 0, zoom: 0 };
  let ativa = true;

  const base = document.createElement('div');
  base.id = 'joystick';
  base.setAttribute('aria-hidden', 'true');
  const pino = document.createElement('div');
  base.appendChild(pino);
  document.body.appendChild(base);
  // Em telas de toque o joystick já aparece parado, para o visitante saber que existe.
  let comToque = window.matchMedia('(pointer: coarse)').matches;
  base.classList.toggle('visivel', comToque);

  function soltarJoystick() {
    joystick.id = null;
    joystick.x = joystick.y = 0;
    pino.style.transform = '';
    base.style.left = base.style.top = '';
    base.classList.remove('ativo');
  }

  function soltarTudo() {
    teclas.clear();
    olhar.id = null;
    soltarJoystick();
  }

  window.addEventListener('keydown', (e) => {
    if (!ativa || !TECLAS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    teclas.add(e.code);
    tocou = true;
  });
  window.addEventListener('keyup', (e) => teclas.delete(e.code));
  // Sem isto, trocar de aba com uma tecla apertada deixa o visitante andando sozinho.
  window.addEventListener('blur', soltarTudo);
  document.addEventListener('visibilitychange', () => document.hidden && soltarTudo());

  tela.addEventListener('contextmenu', (e) => e.preventDefault());

  tela.addEventListener('pointerdown', (e) => {
    const dedo = e.pointerType === 'touch';
    if (!ativa || (!dedo && e.button !== 0)) return;
    inicios.set(e.pointerId, { x: e.clientX, y: e.clientY, hora: e.timeStamp });

    if (dedo && e.clientX < window.innerWidth / 2) {
      if (joystick.id !== null) return;
      joystick.id = e.pointerId;
      joystick.origemX = e.clientX;
      joystick.origemY = e.clientY;
      base.style.left = `${e.clientX}px`;
      base.style.top = `${e.clientY}px`;
      base.classList.add('visivel', 'ativo');
      comToque = true;
      tocou = true;
    } else {
      if (olhar.id !== null) return;
      olhar.id = e.pointerId;
      olhar.x = e.clientX;
      olhar.y = e.clientY;
      olhar.giro = dedo ? GIRO_TOQUE : GIRO_MOUSE;
    }
    tela.setPointerCapture(e.pointerId);
  });

  tela.addEventListener('pointermove', (e) => {
    if (e.pointerId === joystick.id) {
      let dx = (e.clientX - joystick.origemX) / RAIO_JOYSTICK;
      let dy = (e.clientY - joystick.origemY) / RAIO_JOYSTICK;
      const tamanho = Math.hypot(dx, dy);
      if (tamanho > 1) {
        dx /= tamanho;
        dy /= tamanho;
      }
      joystick.x = dx;
      joystick.y = dy;
      pino.style.transform = `translate(${dx * RAIO_JOYSTICK}px, ${dy * RAIO_JOYSTICK}px)`;
    } else if (e.pointerId === olhar.id) {
      soma.giroX += (e.clientX - olhar.x) * olhar.giro;
      soma.giroY += (e.clientY - olhar.y) * olhar.giro;
      olhar.x = e.clientX;
      olhar.y = e.clientY;
    }
  });

  function soltarPonteiro(e) {
    const inicio = inicios.get(e.pointerId);
    inicios.delete(e.pointerId);
    if (e.type === 'pointerup' && inicio && e.timeStamp - inicio.hora < TOQUE_RAPIDO
      && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < TOQUE_PARADO) toque = { x: e.clientX, y: e.clientY };
    if (e.pointerId === joystick.id) soltarJoystick();
    if (e.pointerId === olhar.id) olhar.id = null;
  }
  tela.addEventListener('pointerup', soltarPonteiro);
  tela.addEventListener('pointercancel', soltarPonteiro);
  tela.addEventListener('lostpointercapture', soltarPonteiro);

  tela.addEventListener('wheel', (e) => {
    e.preventDefault(); // não rolar a página
    if (ativa) soma.zoom += e.deltaY * ZOOM_RODA;
  }, { passive: false });

  function apertada(direcao) {
    for (const codigo of teclas) if (TECLAS[codigo] === direcao) return 1;
    return 0;
  }

  // lado e frente têm comprimento máximo 1: na diagonal não anda mais rápido.
  function ler() {
    const lado = apertada('direita') - apertada('esquerda') + joystick.x;
    const frente = apertada('frente') - apertada('tras') - joystick.y;
    const tamanho = Math.max(Math.hypot(lado, frente), 1);
    intencao.lado = lado / tamanho;
    intencao.frente = frente / tamanho;
    intencao.giroX = soma.giroX;
    intencao.giroY = soma.giroY;
    intencao.zoom = soma.zoom;
    soma.giroX = soma.giroY = soma.zoom = 0;
    intencao.tocou = tocou;
    tocou = false;
    intencao.toque = toque;
    toque = null;
    return intencao;
  }

  // false: solta tudo e ignora (conversa aberta).
  function ativar(sim) {
    ativa = sim;
    if (!sim) {
      soltarTudo();
      soma.giroX = soma.giroY = soma.zoom = 0;
    }
    base.classList.toggle('visivel', sim && comToque);
  }

  return { ler, ativar };
}
