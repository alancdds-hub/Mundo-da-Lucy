import * as THREE from 'three';
import { limitar, suavizar, suavizarAngulo } from '../comum/numeros.js';

const ALTURA_COSTAS = 1.25; // para onde a câmera olha, em terceira pessoa
const ALTURA_OLHOS = 1.45; // com a câmera colada, vira primeira pessoa
const PERTO = 1.1; // mais perto que isto, o corpo do visitante some
const DE_LADO = 0.6; // radianos: ao ir até alguém, para um pouco de lado, senão o corpo tapa quem está na frente

// Conversa: os dois aparecem na parte da tela que o painel não cobre.
const ANGULO_EM_PE = 0.75; // 0 = atrás do visitante; 1,57 = de perfil
const ANGULO_DEITADO = 1.0;
const OUTROS_ANGULOS = [1.25, 1.6, 2.1, 2.6]; // quando uma parede tapa o preferido
const ALTURA_DA_CONVERSA = 1.1; // meio da imagem: sobra lugar para o balão
const INCLINACAO_DA_CONVERSA = 0.12;
const CABE_ALTURA = 2.5; // metros que precisam aparecer
const SOBRA_LARGURA = 1.5; // metros além da distância entre os dois

// Gira em volta do visitante e se aproxima quando algo tapa a visão.
// limite: até onde vai o jardim, do centro (a cerca); na conversa a câmera prefere ficar do lado de dentro.
export function criarCamera(camera, { distancia = 3.4, inclinacao = 0.22, limite = Infinity } = {}) {
  camera.rotation.order = 'YXZ'; // primeiro vira para os lados, depois inclina
  const olhar = { giro: 0, inclinacao };
  const alvo = new THREE.Vector3();
  const direcao = new THREE.Vector3(); // do visitante para a câmera
  const raio = new THREE.Raycaster();
  const ponto = new THREE.Vector3();
  const daqui = new THREE.Vector3();
  let desejada = distancia;
  let atual = distancia;
  let mostraCorpo = true;

  let outro = null; // posição de quem está na conversa, ou null
  const coberto = { direita: 0, baixo: 0 }; // pixels tapados pelo painel
  let angulo = ANGULO_EM_PE; // de que lado da dupla a câmera fica (negativo = o outro lado)
  let mistura = 0; // 0 = passeio, 1 = conversa
  const conversa = { giro: 0, distancia, alvo: new THREE.Vector3() }; // o último enquadramento, para sair dele aos poucos

  const primeiraPessoa = () => desejada <= PERTO;

  function girar(x, y) {
    olhar.giro -= x;
    olhar.inclinacao = limitar(olhar.inclinacao + y, -1.2, 1.2);
  }

  // Quanto a câmera pode se afastar de "alvo" na direção dada, sem entrar no chão, na casa nem na árvore.
  // tapaVisao: grupos com poucas malhas. Nunca flores nem cerca: são centenas de instâncias.
  function espaco(giro, inclinada, pedida, tapaVisao) {
    const c = Math.cos(inclinada);
    direcao.set(Math.sin(giro) * c, Math.sin(inclinada), Math.cos(giro) * c);
    let livre = pedida;
    if (direcao.y < 0) livre = Math.min(livre, (alvo.y - 0.25) / -direcao.y);
    raio.set(alvo, direcao);
    raio.far = pedida + 0.3;
    const [toque] = raio.intersectObjects(tapaVisao, true);
    return toque ? Math.min(livre, Math.max(toque.distance - 0.3, 0)) : livre;
  }

  const costas = (posicao, para) => Math.atan2(posicao.x - para.x, posicao.z - para.z);

  // Distância para os dois caberem na parte livre da tela, vistos neste ângulo.
  function distanciaDaConversa(separacao, angulo) {
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    const metros = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2; // altura vista a 1 m
    const livreAltura = Math.max(altura - coberto.baixo, altura * 0.35) / altura;
    const livreLargura = Math.max(largura - coberto.direita, 120) / altura;
    return limitar(Math.max(
      CABE_ALTURA / (metros * livreAltura),
      (separacao * Math.abs(Math.sin(angulo)) + SOBRA_LARGURA) / (metros * livreLargura),
    ), 2.2, 7);
  }

  // Daqui dá para ver a cabeça de quem está em p?
  function enxerga(daqui, p, tapaVisao) {
    ponto.set(p.x, ALTURA_COSTAS, p.z).sub(daqui);
    raio.far = ponto.length();
    raio.set(daqui, ponto.normalize());
    return raio.intersectObjects(tapaVisao, true).length === 0;
  }

  // Escolhe de onde ver os dois: o ângulo preferido, do lado em que a câmera já está; com parede na frente, os outros.
  function escolherAngulo(posicao, quem, tapaVisao) {
    const atras = costas(posicao, quem);
    const separacao = Math.hypot(quem.x - posicao.x, quem.z - posicao.z);
    const s = Math.sin(olhar.giro - atras) >= 0 ? 1 : -1;
    const preferido = window.innerWidth < window.innerHeight ? ANGULO_EM_PE : ANGULO_DEITADO;
    alvo.set((posicao.x + quem.x) / 2, ALTURA_DA_CONVERSA, (posicao.z + quem.z) / 2);
    let melhor = 0;
    for (const a of [preferido, ...OUTROS_ANGULOS]) {
      for (const candidato of [s * a, -s * a]) {
        const pedida = distanciaDaConversa(separacao, a);
        const livre = espaco(atras + candidato, INCLINACAO_DA_CONVERSA, pedida, tapaVisao);
        daqui.copy(alvo).addScaledVector(direcao, livre);
        let nota = livre / pedida;
        if (!enxerga(daqui, posicao, tapaVisao) || !enxerga(daqui, quem, tapaVisao)) nota *= 0.3;
        if (Math.max(Math.abs(daqui.x), Math.abs(daqui.z)) > limite) nota *= 0.8; // cerca na frente
        if (a > 1.7) nota *= 0.7; // o outro fica de costas
        if (nota > melhor + 0.01) {
          melhor = nota;
          angulo = candidato;
        }
        if (nota > 0.95) return;
      }
    }
  }

  // Começa (ou termina, com null) a olhar a conversa. "quem" é a posição viva do outro.
  function conversar(quem, posicao, tapaVisao) {
    if (quem && !outro) escolherAngulo(posicao, quem, tapaVisao);
    // Ao fechar, a câmera fica um pouco de lado: continua dando para ver quem está na frente.
    if (!quem && outro && !primeiraPessoa()) olhar.giro = costas(posicao, outro) + Math.sign(angulo) * DE_LADO;
    outro = quem;
  }

  // Pixels da tela tapados pelo painel da conversa.
  function cobrir(direita, baixo) {
    coberto.direita = direita;
    coberto.baixo = baixo;
  }

  // Vira aos poucos para as costas de quem anda sozinho ("Ir até ela").
  function acompanhar(rumo, dt) {
    const atras = rumo + Math.PI;
    const s = Math.sin(olhar.giro - atras) >= 0 ? 1 : -1;
    const folga = limitar(atual - 0.5, 0, 1); // com a câmera colada, o corpo não tapa nada
    olhar.giro = suavizarAngulo(olhar.giro, atras + s * DE_LADO * folga, 2.5, dt);
  }

  function atualizar(dt, posicao, tapaVisao) {
    mistura = suavizar(mistura, outro ? 1 : 0, 5, dt);
    if (!outro && mistura < 0.002) mistura = 0;
    const largura = window.innerWidth;
    const altura = window.innerHeight;

    const altura1 = ALTURA_OLHOS + (ALTURA_COSTAS - ALTURA_OLHOS) * limitar(atual / PERTO, 0, 1);
    let giro = olhar.giro;
    let inclinada = olhar.inclinacao;
    let pedida = desejada;
    alvo.set(posicao.x, altura1, posicao.z);

    if (outro) {
      if (primeiraPessoa()) {
        conversa.giro = costas(posicao, outro);
        conversa.distancia = desejada;
        conversa.alvo.copy(alvo);
      } else {
        conversa.giro = costas(posicao, outro) + angulo;
        conversa.distancia = distanciaDaConversa(Math.hypot(outro.x - posicao.x, outro.z - posicao.z), angulo);
        conversa.alvo.set((posicao.x + outro.x) / 2, ALTURA_DA_CONVERSA, (posicao.z + outro.z) / 2);
      }
    }
    if (mistura > 0) {
      giro += Math.atan2(Math.sin(conversa.giro - giro), Math.cos(conversa.giro - giro)) * mistura;
      inclinada += (INCLINACAO_DA_CONVERSA - inclinada) * mistura;
      pedida += (conversa.distancia - pedida) * mistura;
      alvo.lerp(conversa.alvo, mistura);
    }

    const livre = espaco(giro, inclinada, pedida, tapaVisao);
    atual = livre < atual && !outro ? livre : suavizar(atual, livre, outro ? 8 : 5, dt); // aproxima na hora, afasta devagar
    if (atual > livre && mistura > 0.98) atual = livre;
    camera.position.copy(alvo).addScaledVector(direcao, atual);
    camera.rotation.set(-inclinada, giro, 0);
    mostraCorpo = mistura > 0
      ? Math.hypot(camera.position.x - posicao.x, camera.position.z - posicao.z) > PERTO * 0.8 && !primeiraPessoa()
      : atual > PERTO;

    // Empurra a imagem para o meio da parte livre da tela.
    const x = Math.round((coberto.direita / 2) * mistura);
    const y = Math.round((coberto.baixo / 2) * mistura);
    if (x || y) camera.setViewOffset(largura, altura, x, y, largura, altura);
    else if (camera.view?.enabled) camera.clearViewOffset();
  }

  return {
    olhar,
    girar,
    atualizar,
    conversar,
    cobrir,
    acompanhar,
    aproximar(metros) { desejada = limitar(desejada + metros, 0, 6); },
    get mostraCorpo() { return mostraCorpo; },
    // Pelo que foi pedido, não pelo que a parede deixa.
    get primeiraPessoa() { return primeiraPessoa(); },
  };
}
