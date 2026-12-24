// Andar e olhar em primeira pessoa: teclado, mouse e toque.
// No toque, a metade esquerda da tela é o joystick e a direita gira a visão.

const VELOCIDADE = 3; // metros por segundo
const LIMITE = 14.5; // a cerca fica em ±15
const GIRO_MOUSE = 0.004; // radianos por pixel
const GIRO_TOQUE = 0.006;
const INCLINACAO_MAXIMA = (80 * Math.PI) / 180;
const RAIO_JOYSTICK = 56; // pixels

// event.code é a posição física da tecla: WASD funciona em qualquer layout.
const TECLAS = {
  KeyW: 'frente', ArrowUp: 'frente',
  KeyS: 'tras', ArrowDown: 'tras',
  KeyA: 'esquerda', ArrowLeft: 'esquerda',
  KeyD: 'direita', ArrowRight: 'direita',
};

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

export function criarControles(camera, tela) {
  camera.rotation.order = 'YXZ'; // primeiro vira para os lados, depois inclina

  const teclas = new Set();
  const joystick = { id: null, origemX: 0, origemY: 0, x: 0, y: 0 };
  const olhar = { id: null, x: 0, y: 0, giro: 0 };

  const base = document.createElement('div');
  base.id = 'joystick';
  base.setAttribute('aria-hidden', 'true');
  const pino = document.createElement('div');
  base.appendChild(pino);
  document.body.appendChild(base);
  // Em telas de toque o joystick já aparece parado, para o visitante saber que existe.
  base.classList.toggle('visivel', window.matchMedia('(pointer: coarse)').matches);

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
    if (!TECLAS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    teclas.add(e.code);
  });
  window.addEventListener('keyup', (e) => teclas.delete(e.code));
  // Sem isto, trocar de aba com uma tecla apertada deixa o visitante andando sozinho.
  window.addEventListener('blur', soltarTudo);
  document.addEventListener('visibilitychange', () => document.hidden && soltarTudo());

  tela.addEventListener('contextmenu', (e) => e.preventDefault());

  tela.addEventListener('pointerdown', (e) => {
    const toque = e.pointerType === 'touch';
    if (!toque && e.button !== 0) return;

    if (toque && e.clientX < window.innerWidth / 2) {
      if (joystick.id !== null) return;
      joystick.id = e.pointerId;
      joystick.origemX = e.clientX;
      joystick.origemY = e.clientY;
      base.style.left = `${e.clientX}px`;
      base.style.top = `${e.clientY}px`;
      base.classList.add('visivel', 'ativo');
    } else {
      if (olhar.id !== null) return;
      olhar.id = e.pointerId;
      olhar.x = e.clientX;
      olhar.y = e.clientY;
      olhar.giro = toque ? GIRO_TOQUE : GIRO_MOUSE;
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
      camera.rotation.y -= (e.clientX - olhar.x) * olhar.giro;
      camera.rotation.x = limitar(
        camera.rotation.x - (e.clientY - olhar.y) * olhar.giro,
        -INCLINACAO_MAXIMA,
        INCLINACAO_MAXIMA
      );
      olhar.x = e.clientX;
      olhar.y = e.clientY;
    }
  });

  function soltarPonteiro(e) {
    if (e.pointerId === joystick.id) soltarJoystick();
    if (e.pointerId === olhar.id) olhar.id = null;
  }
  tela.addEventListener('pointerup', soltarPonteiro);
  tela.addEventListener('pointercancel', soltarPonteiro);
  tela.addEventListener('lostpointercapture', soltarPonteiro);

  const apertada = (direcao) => [...teclas].some((codigo) => TECLAS[codigo] === direcao);

  // segundos: tempo desde o quadro anterior.
  function atualizar(segundos) {
    let lado = apertada('direita') - apertada('esquerda') + joystick.x;
    let frente = apertada('frente') - apertada('tras') - joystick.y;
    const tamanho = Math.hypot(lado, frente);
    if (tamanho === 0) return;
    if (tamanho > 1) {
      // na diagonal não anda mais rápido
      lado /= tamanho;
      frente /= tamanho;
    }

    const passo = VELOCIDADE * segundos;
    const sen = Math.sin(camera.rotation.y);
    const cos = Math.cos(camera.rotation.y);
    const p = camera.position;
    p.x = limitar(p.x + (lado * cos - frente * sen) * passo, -LIMITE, LIMITE);
    p.z = limitar(p.z - (lado * sen + frente * cos) * passo, -LIMITE, LIMITE);
  }

  return { atualizar };
}
