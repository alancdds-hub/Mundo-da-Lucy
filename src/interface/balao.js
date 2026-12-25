// Balão de fala sobre a cabeça de cada Muse, em HTML por cima do canvas.
// Texto entra só com textContent (docs/CONTRATOS.md, seção 5).
import * as THREE from 'three';
import { separar } from './separar.js';

const MAXIMO = 160; // letras; o texto inteiro fica no painel
const DISTANCIA = 20; // metros da câmera
const ACIMA_DA_CABECA = 0.35;
const MARGEM = 8; // px das bordas

export function criarBaloes() {
  const baloes = new Map(); // id → { div, resta, largura, altura, x, y }
  const naVez = []; // os que aparecem neste quadro
  const ponto = new THREE.Vector3();

  function criar(id) {
    const div = document.createElement('div');
    div.className = 'balao';
    div.setAttribute('aria-hidden', 'true'); // o painel já anuncia a mensagem
    // No começo do body: o botão e o painel ficam por cima.
    document.body.prepend(div);
    const balao = { div, resta: 0, largura: 0, altura: 0 };
    baloes.set(id, balao);
    return balao;
  }

  // segundos = 0 fecha o balão.
  function mostrar(id, texto, segundos) {
    const balao = baloes.get(id) ?? criar(id);
    balao.resta = segundos;
    balao.pontos = texto === '…';
    if (segundos <= 0) return;
    balao.div.textContent = texto.length > MAXIMO ? `${texto.slice(0, MAXIMO - 1)}…` : texto;
    balao.largura = 0; // medir de novo
  }

  // Deitado, o painel da conversa é uma coluna à direita: o balão fica à esquerda dele.
  function larguraLivre() {
    const painel = document.getElementById('conversa');
    return painel && !painel.hidden && painel.offsetLeft > 0 ? painel.offsetLeft : window.innerWidth;
  }

  // Os botões de gesto ficam no alto: o balão não passa por cima deles.
  function topoLivre() {
    const botoes = document.getElementById('gestos');
    return botoes && !botoes.hidden ? botoes.offsetTop + botoes.offsetHeight : 0;
  }

  // Chamar depois de desenhar o quadro: usa a câmera já no lugar.
  function atualizar(camera, muses, dt) {
    naVez.length = 0;
    for (const muse of muses) {
      const balao = baloes.get(muse.id);
      ponto.copy(muse.posicao).setY(muse.corpo.altura + ACIMA_DA_CABECA);
      const distancia = camera.position.distanceTo(ponto);
      if (!balao) {
        muse.mostrarPlaca(true, distancia);
        continue;
      }
      balao.resta = Math.max(0, balao.resta - dt);
      const perto = distancia <= DISTANCIA;
      ponto.project(camera);
      const naTela = perto && ponto.z < 1 && Math.abs(ponto.x) < 1.1;
      // Quem fala fora da tela aparece no alto, com o nome: a resposta pode chegar depois de você sair de perto.
      const visivel = balao.resta > 0 && (naTela || !balao.pontos);
      balao.div.classList.toggle('visivel', visivel);
      if (visivel && naTela === balao.div.classList.contains('longe')) {
        balao.div.classList.toggle('longe', !naTela);
        balao.div.dataset.quem = muse.nome;
        balao.largura = 0;
      }
      muse.mostrarPlaca(!visivel, distancia);
      if (!visivel) continue;
      // Medir custa: só quando o texto ou a tela mudam.
      if (!balao.largura || balao.tela !== window.innerWidth) {
        balao.largura = balao.div.offsetWidth;
        balao.altura = balao.div.offsetHeight;
        balao.tela = window.innerWidth;
      }
      const meia = balao.largura / 2 + MARGEM;
      const alto = topoLivre() + balao.altura + MARGEM;
      balao.x = naTela
        ? THREE.MathUtils.clamp((ponto.x * 0.5 + 0.5) * window.innerWidth, meia, larguraLivre() - meia)
        : larguraLivre() / 2;
      balao.y = naTela
        ? THREE.MathUtils.clamp((-ponto.y * 0.5 + 0.5) * window.innerHeight, alto, window.innerHeight - MARGEM)
        : alto;
      naVez.push(balao);
    }
    if (naVez.length > 1) separar(naVez, topoLivre() + MARGEM);
    for (const { div, x, y } of naVez) div.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`;
  }

  return { mostrar, atualizar };
}
