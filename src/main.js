import * as THREE from 'three';
import { criarEntrada } from './jogador/entrada.js';
import { criarVisitante } from './jogador/visitante.js';
import { criarCamera } from './jogador/camera.js';
import { criarColisao } from './jogador/colisao.js';
import { montarCenario } from './mundo/cenario.js';
import { criarBoneco } from './personagens/boneco.js';
import { carregarFichas } from './personagens/fichas.js';
import { criarMuse } from './personagens/muse.js';
import { criarLigacaoDaConversa } from './ligacao-conversa.js';
import { criarLigacaoDoPasseio } from './ligacao-passeio.js';
import { criarLigacaoDosGestos } from './ligacao-gestos.js';
import { criarLigacaoDaPonte } from './ligacao-ponte.js';
import { criarLembrancas } from './ligacao-lembrancas.js';
import { criarEscolha } from './ligacao-escolha.js';
import { criarLigacaoDaGente } from './ligacao-gente.js';
import { criarLigacaoDasFerramentas } from './ligacao-ferramentas.js';
import { criarRegulador } from './comum/regulador.js';
import { criarBaloes } from './interface/balao.js';
import { criarMedidor } from './interface/medidor.js';
import { PONTE, VERSAO, VISITANTE } from './config.js';

const aviso = document.getElementById('aviso');
const TEMPO_DE_LEITURA = 1.5; // segundos que o balão fica depois que a boca para
const TEMPO_DE_CHEGAR = 1.5; // segundos de câmera virando depois do "Ir até ela"

// Com o celular em pé a visão fica estreita: abre o campo vertical (até 75°)
// para chegar perto de 42° na horizontal.
function campoDeVisao(proporcao) {
  const vertical = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(21)) / proporcao));
  return THREE.MathUtils.clamp(vertical, 60, 75);
}

const parametros = new URLSearchParams(location.search);
// Outra ponte (ou "nenhuma") só neste computador, para os testes. Num link público, isto entregaria a chave a um estranho.
const ponteDoTeste = location.hostname === 'localhost' ? parametros.get('ponte') : null;
const enderecoDaPonte = ponteDoTeste === 'nenhuma' ? null : ponteDoTeste ?? PONTE;

function iniciar(renderizador) {
  // Da melhor para a pior: o regulador desce quando o aparelho engasga.
  const melhor = Math.min(window.devicePixelRatio, 2);
  const resolucoes = [melhor, ...[1.5, 1.25, 1].filter((r) => r < melhor)];
  renderizador.setPixelRatio(melhor);
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  // O cenário não se mexe: a sombra é desenhada uma vez, não a cada quadro.
  renderizador.shadowMap.autoUpdate = false;
  document.body.appendChild(renderizador.domElement);
  // Se o celular derrubar o 3D e devolver, a sombra precisa ser desenhada de novo.
  renderizador.domElement.addEventListener('webglcontextrestored', () => {
    renderizador.shadowMap.needsUpdate = true;
  });

  const cena = new THREE.Scene();
  const { objetos, limite, colisores, tapaVisao, lugares, temPiso } = montarCenario(cena);
  const colisao = criarColisao({ limite, colisores });

  renderizador.shadowMap.needsUpdate = true; // cena montada

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
  // Visitante olhando para a casa (-z), com a câmera atrás.
  const terceiraPessoa = criarCamera(camera, { distancia: 3.4, limite });
  const visitante = criarVisitante({ corpo: criarBoneco(VISITANTE), colisao, x: 0, z: 9 });
  cena.add(visitante.corpo.raiz);
  objetos.push(visitante.corpo);

  function ajustar() {
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    camera.aspect = largura / altura;
    camera.fov = campoDeVisao(camera.aspect);
    camera.updateProjectionMatrix();
    renderizador.setSize(largura, altura);
  }
  window.addEventListener('resize', ajustar);
  ajustar();

  const entrada = criarEntrada(renderizador.domElement);
  const medir = parametros.has('fps') ? criarMedidor(renderizador, VERSAO) : () => {};
  const muses = []; // enche quando as fichas chegam
  const escolha = criarEscolha({ muses, camera });
  const escolhida = () => escolha.escolhida;
  const conversa = criarLigacaoDaConversa({
    muses, visitante, entrada, tela: renderizador.domElement, camera: terceiraPessoa, tapaVisao, escolhida,
  });
  const baloes = criarBaloes();
  const gente = criarLigacaoDaGente({
    cena, muses, visitante, camera, aoMurmurar: (muse) => baloes.mostrar(muse.id, '💬', 3),
  });
  const ligacao = criarLigacaoDaPonte({ endereco: enderecoDaPonte, muses, conversa, aoGente: gente.receber });
  gente.ligar(ligacao.ponte);
  const lembrancas = criarLembrancas({ ponte: ligacao.ponte, visitante, lugares });
  const passeio = criarLigacaoDoPasseio({
    muses, visitante, colisao, camera, escolhida, conversaAberta: () => conversa.aberta, aoChamar: lembrancas.chamou, aoIr: lembrancas.foiAte,
    chamarDeLonge: gente.chamar,
  });
  const gestos = criarLigacaoDosGestos({
    muses, visitante, camera: terceiraPessoa, conversaAberta: () => conversa.aberta, aoFazer: lembrancas.fezGesto,
    naPonte: gente.naPonte,
  });
  const ferramentas = criarLigacaoDasFerramentas({
    cena, objetos, colisao, visitante, muses, tela: renderizador.domElement, temPiso,
    contar: (nome, valor = null, para = null) => ligacao.ponte?.fez(nome, para, valor),
  });
  // O que um Muse diz vai para o painel e para o balão.
  const aoMuse = {
    aoFalar(muse, texto, segundos, para) {
      const outra = muses.find((m) => m.id === para);
      if (outra) {
        muse.virarPara(outra.posicao);
        outra.virarPara(muse.posicao);
      }
      conversa.aoFalar(muse, texto, outra);
      ferramentas.aoFalar();
      baloes.mostrar(muse.id, texto, segundos + TEMPO_DE_LEITURA);
    },
    aoPensar(muse, ativo) {
      conversa.aoPensar(muse, ativo);
      baloes.mostrar(muse.id, '…', ativo ? 120 : 0);
    },
  };
  if (parametros.has('teste')) window.__mundo = { renderizador, cena, camera, visitante, muses };
  const relogio = new THREE.Clock();
  const regulador = criarRegulador({
    niveis: parametros.has('teste') ? 1 : resolucoes.length, // o teste roda sem placa de vídeo
    aoMudar(nivel) {
      renderizador.setPixelRatio(resolucoes[nivel]);
      ajustar();
    },
  });
  let seguirRumo = true;
  let chegando = 0; // segundos em que a câmera ainda vira depois que o visitante para

  renderizador.setAnimationLoop((agora) => {
    if (!regulador.quadro(agora)) return;
    // Teto de 0,25 s: depois de uma pausa longa o visitante não dá um salto.
    const dt = Math.min(relogio.getDelta(), 0.25);
    const { lado, frente, giroX, giroY, zoom, tocou, toque } = entrada.ler();
    if (toque) escolha.tocar(toque.x, toque.y);
    escolha.atualizar(dt);
    if (tocou) visitante.parar();
    if (giroX || giroY) seguirRumo = false; // quem arrasta manda na câmera
    if (!visitante.andandoSozinho) seguirRumo = true;
    if (tocou || giroX || giroY || conversa.aberta) chegando = 0;
    terceiraPessoa.girar(giroX, giroY);
    terceiraPessoa.aproximar(zoom);
    visitante.atualizar(dt, lado, frente, terceiraPessoa.olhar.giro);
    // O fim do caminho é curto demais para a câmera virar: ela termina de virar já parada.
    chegando = visitante.andandoSozinho ? (seguirRumo ? TEMPO_DE_CHEGAR : 0) : Math.max(chegando - dt, 0);
    if (chegando > 0) terceiraPessoa.acompanhar(visitante.corpo.raiz.rotation.y, dt);
    for (const objeto of objetos) objeto.atualizar?.(dt);
    for (const muse of muses) muse.atualizar(dt, visitante);
    conversa.atualizar(dt);
    gestos.atualizar(dt);
    lembrancas.atualizar(dt);
    gente.atualizar(dt);
    ferramentas.atualizar(dt, conversa.aberta);
    terceiraPessoa.atualizar(dt, visitante.posicao, tapaVisao);
    visitante.corpo.raiz.visible = terceiraPessoa.mostraCorpo;
    renderizador.render(cena, camera);
    ferramentas.fotografar();
    baloes.atualizar(camera, muses, dt);
    passeio.atualizar();
    medir();
  });
  aviso.hidden = true;

  // O jardim já está na tela; os Muses entram quando as fichas chegarem.
  const comum = { ...aoMuse, colisao, lugares, ponte: ligacao.ponte, falasFixas: !enderecoDaPonte };
  chamarMuses(cena, muses, comum, () => {
    gente.chegouMuse();
    ligacao.mostrar();
  });
}

async function chamarMuses(cena, muses, comum, aoChegar) {
  for (const { ficha, pasta } of await carregarFichas()) {
    try {
      const muse = await criarMuse({ ficha, pasta, ...comum });
      cena.add(muse.corpo.raiz);
      muses.push(muse);
      aoChegar();
    } catch (erro) {
      console.error(`muses/${ficha.id}:`, erro);
    }
  }
}

let renderizador = null;
try {
  renderizador = new THREE.WebGLRenderer({ antialias: true });
} catch (erro) {
  console.error(erro);
  aviso.textContent = 'Este aparelho ou navegador não conseguiu abrir o 3D (WebGL).';
}
if (renderizador) {
  try {
    iniciar(renderizador);
  } catch (erro) {
    console.error(erro);
    aviso.textContent = `Algo deu errado ao montar o jardim. Recarregue; se continuar, mande esta mensagem ao Alan: ${erro.message}`;
  }
}
