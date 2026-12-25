// Sons do jardim, todos feitos em código (sem arquivo e sem licença): água, passos, passarinhos, grilos e avisos.
import { limitar } from '../comum/numeros.js';

const GAVETA = 'mundo-da-lucy-som';
const VOLUME = 0.5;
const AGUA_ATE = 12; // metros da fonte até não se ouvir mais

// contexto: só para os testes. O navegador só deixa tocar depois do primeiro toque na página.
export function criarSom({ contexto = null } = {}) {
  let ctx = contexto;
  let geral = null;
  let agua = null;
  let ruido = null;
  let proximoBicho = 2;
  let mudo = false;
  try { mudo = localStorage.getItem(GAVETA) === 'mudo'; } catch { /* sem gaveta */ }

  function montar() {
    geral = ctx.createGain();
    geral.gain.value = mudo ? 0 : VOLUME;
    geral.connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const dados = ruido.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
    // Água: chiado sem os graves, tocando sem parar; o volume vem da distância.
    const chiado = ctx.createBufferSource();
    chiado.buffer = ruido;
    chiado.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.value = 1500;
    filtro.Q.value = 0.5;
    agua = ctx.createGain();
    agua.gain.value = 0;
    chiado.connect(filtro).connect(agua).connect(geral);
    chiado.start();
  }

  // Chamar no primeiro toque ou tecla.
  function ligar() {
    if (geral) {
      if (ctx.state === 'suspended') ctx.resume?.();
      return;
    }
    const Contexto = window.AudioContext ?? window.webkitAudioContext;
    ctx ??= Contexto ? new Contexto() : null;
    if (ctx) montar();
  }

  // Aba ou aplicativo escondido: o laço para, mas a água continuaria tocando.
  function esconder(sim) {
    if (!geral) return;
    if (sim) ctx.suspend?.();
    else ctx.resume?.();
  }

  // Um som curto que sobe e some. de → ate: a nota desliza.
  function nota({ de, ate = de, dura, forte, em = 0, tipo = 'sine' }) {
    if (!geral || mudo) return;
    const t = ctx.currentTime + em;
    const fonte = ctx.createOscillator();
    const volume = ctx.createGain();
    fonte.type = tipo;
    fonte.frequency.setValueAtTime(de, t);
    fonte.frequency.exponentialRampToValueAtTime(ate, t + dura);
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(forte, t + Math.min(0.02, dura / 3));
    volume.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    fonte.connect(volume).connect(geral);
    fonte.start(t);
    fonte.stop(t + dura + 0.02);
  }

  function passo(naPedra) {
    if (!geral || mudo) return;
    const t = ctx.currentTime;
    const fonte = ctx.createBufferSource();
    fonte.buffer = ruido;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = (naPedra ? 1500 : 650) * (0.85 + Math.random() * 0.3);
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(naPedra ? 0.35 : 0.7, t);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    fonte.connect(filtro).connect(volume).connect(geral);
    fonte.start(t, Math.random(), 0.12);
  }

  function passarinho() {
    const base = 2300 + Math.random() * 1400;
    const vezes = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < vezes; i++) nota({ de: base, ate: base * (1.15 + Math.random() * 0.3), dura: 0.09, forte: 0.12, em: i * 0.14 });
  }
  function grilo() {
    for (let i = 0; i < 6; i++) nota({ de: 4300, dura: 0.035, forte: 0.07, em: i * 0.06, tipo: 'triangle' });
  }

  function atualizar(dt, { distanciaDaFonte, escura }) {
    if (!geral) return;
    const perto = limitar(1 - distanciaDaFonte / AGUA_ATE, 0, 1);
    agua.gain.setTargetAtTime(perto * perto * 0.35, ctx.currentTime, 0.2);
    proximoBicho -= dt;
    if (proximoBicho > 0) return;
    proximoBicho = escura ? 1 + Math.random() * 2 : 3 + Math.random() * 6;
    if (escura) grilo();
    else passarinho();
  }

  return {
    ligar,
    esconder,
    atualizar,
    passo,
    fala: () => nota({ de: 740, ate: 988, dura: 0.12, forte: 0.2 }), // uma Muse falou
    coracao() { [784, 988, 1319].forEach((de, i) => nota({ de, dura: 0.18, forte: 0.22, em: i * 0.09 })); },
    foto() { nota({ de: 2600, ate: 900, dura: 0.05, forte: 0.15, tipo: 'square' }); },
    // Devolve true se ficou mudo.
    alternar() {
      mudo = !mudo;
      if (geral) geral.gain.value = mudo ? 0 : VOLUME;
      try { localStorage.setItem(GAVETA, mudo ? 'mudo' : 'ligado'); } catch { /* sem gaveta */ }
      return mudo;
    },
    get mudo() { return mudo; },
  };
}
