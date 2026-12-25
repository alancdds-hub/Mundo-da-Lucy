// O corpo de uma Muse. Vive aqui, na ponte: existe com o jardim fechado e é o mesmo em todas as telas.
// Quem decide é a mente, no aplicativo dela. Aqui só se cumpre o plano, passo a passo, e se conta o que aconteceu.
// Não sabe de rede nem de armazenamento: quem liga as peças é jardim.js.
import { acharCaminho, lugarPerto } from '../../src/personagens/caminho.js';
import { criarColisao } from '../../src/jogador/colisao.js';
import { criarRota } from '../../src/comum/rota.js';
import { DURACAO } from '../../src/comum/gestos.js';
import { limitar } from '../../src/comum/numeros.js';
import { limparTexto } from '../../src/mentes/mensagens.js';
import { PLANTA } from '../../src/mundo/planta.js';

const TIQUE = 125; // ms: 8 notícias por segundo, o que o jardim já sabe acompanhar
const INSTANTE = 0.001; // segundos: o passo novo começa neste tique, não no próximo
const RITMO = { passeando: 1.6, correndo: 3.2 }; // m/s; a visita anda a 3
const RAIO = 0.4;
const RAIO_DOS_OUTROS = 0.3; // um pouco menos que o de verdade: encostada em alguém, ela ainda acha por onde sair
const AO_LADO = 1.4; // metros: seguindo alguém, para aqui
const MIRA = 0.9; // …mas mira mais perto: mirando na borda, nunca alcança quem anda
const COLADA = 5; // metros: daqui para perto, corrige o caminho a cada tique
const REFAZER = 0.5; // segundos entre um caminho novo e outro, de longe
const LETRAS = 1000;
export const PASSOS = 20; // por plano
const VOLANTE_VALE = 700; // ms: sem comando novo, para
const GIRO_MAXIMO = Math.PI; // radianos por segundo no volante

const numero = (v, menor, maior, padrao) => (Number.isFinite(v) ? limitar(v, menor, maior) : padrao);
const passada = (v, padrao) => (Object.hasOwn(RITMO, v) ? v : padrao);
const nome = (v) => limparTexto(v, 30).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') || null; // "Árvore" → "arvore"
const ponto = (v) => (v && Number.isFinite(v.x) && Number.isFinite(v.z) && Math.max(Math.abs(v.x), Math.abs(v.z)) <= PLANTA.limite ? { x: v.x, z: v.z } : null);

// O que se pode pedir ao corpo. Cada um devolve o passo limpo, ou algo vazio se não servir.
const PEDIDOS = {
  ir: ({ ir, ritmo }) => (ponto(ir) ?? nome(ir)) && { ir: ponto(ir) ?? nome(ir), ritmo: passada(ritmo, 'passeando') },
  seguir: ({ seguir, por, ritmo }) => nome(seguir) && { seguir: nome(seguir), por: numero(por, 1, 60, 10), ritmo: passada(ritmo, 'correndo') },
  fugir: ({ fugir, por }) => nome(fugir) && { fugir: nome(fugir), por: numero(por, 1, 60, 8) },
  olhar: ({ olhar }) => (ponto(olhar) ?? nome(olhar)) && { olhar: ponto(olhar) ?? nome(olhar) },
  virar: ({ virar }) => Number.isFinite(virar) && { virar: limitar(virar, -360, 360) }, // graus; mais é para a esquerda dela
  gesto: ({ gesto }) => Object.hasOwn(DURACAO, gesto) && { gesto },
  falar: ({ falar, para }) => limparTexto(falar, LETRAS) && { falar: limparTexto(falar, LETRAS), para },
  expressao: ({ expressao }) => limparTexto(expressao, 30) && { expressao: limparTexto(expressao, 30) },
  esperar: ({ esperar }) => Number.isFinite(esperar) && { esperar: limitar(esperar, 0, 30) },
};
const verbo = (passo) => Object.keys(PEDIDOS).find((v) => Object.hasOwn(passo ?? {}, v));

// Devolve { passos, avisos }: só o que dá para fazer, e o que ficou de fora com o motivo.
export function limparPlano(plano) {
  const passos = [];
  const avisos = [];
  plano.slice(0, PASSOS).forEach((passo, i) => {
    const qual = typeof passo === 'object' && verbo(passo);
    const limpo = qual && PEDIDOS[qual](passo);
    if (limpo) passos.push(limpo);
    else avisos.push(`Passo ${i + 1} do plano não entendido; pulei.`);
  });
  if (plano.length > PASSOS) avisos.push(`Plano com mais de ${PASSOS} passos: fiquei com os primeiros.`);
  return { passos, avisos };
}

// lugar: { x, z, giro } de onde o corpo parte. outros(): Map id → { x, z, v } de quem mais está no jardim.
// quem(nome): id da pessoa ou Muse com esse nome, ou null ("visita" é quem está com ela).
// mandar(lugar, reflexo): ela se mexeu; reflexo diz se foi por uma reação (reacoes.js).
// fazer(pedido): fala, gesto ou expressão. contar(texto): para a mente ler.
// aoMudar(o que): 'ultimo' passo começou, 'acabou' o plano, ou 'parou' o volante.
export function criarCorpo({ lugar, outros, quem, mandar, fazer, contar, aoMudar }) {
  const colisao = criarColisao(PLANTA);
  const posicao = { x: lugar.x, z: lugar.z };
  colisao.mover(posicao, 1e-6, 0, { raio: RAIO }); // se um obstáculo novo nasceu aqui, sai de dentro dele
  const vizinhos = new Map(); // id → colisor de quem está no jardim agora
  let rumo = lugar.giro;
  let velocidade = 0;
  let plano = [];
  let atual = null; // { passo, andar(dt) → acabou? }
  let relogio = null;
  let antes = 0;
  let ultimaNoticia = '';
  let volante = null; // { frente, lado, giro, ate }: a mente dirigindo o corpo direto
  let reflexo = false; // o passo de agora veio de uma reação?

  function verVizinhos() {
    const agora = outros();
    for (const [id, c] of vizinhos) if (!agora.has(id)) { colisao.remover(c); vizinhos.delete(id); }
    for (const [id, { x, z }] of agora) {
      if (!vizinhos.has(id)) vizinhos.set(id, colisao.adicionar({ raio: RAIO_DOS_OUTROS }));
      Object.assign(vizinhos.get(id), { x, z });
    }
  }

  const pessoa = (alvo) => outros().get(quem(alvo) ?? alvo);
  const onde = (alvo) => (typeof alvo === 'string' ? pessoa(alvo) ?? (Object.hasOwn(PLANTA.lugares, alvo) ? PLANTA.lugares[alvo] : null) : alvo);
  const virarPara = (p) => { rumo = Math.atan2(p.x - posicao.x, p.z - posicao.z); };
  const distancia = (p) => Math.hypot(p.x - posicao.x, p.z - posicao.z);
  const caminhoAte = (p) => acharCaminho(posicao, p, colisao.colisores, PLANTA.limite, RAIO);
  const caminhoPertoDe = (p, metros) => lugarPerto(posicao, p, colisao.colisores, PLANTA.limite, RAIO, metros)?.rota ?? null;

  // Devolve andar(dt) → 'andando' | 'chegou' | 'travou'.
  function seguirPontos(pontos, rapidez) {
    const rota = criarRota({ posicao, colisao, velocidade: rapidez, opcoes: { raio: RAIO } });
    rota.seguir(pontos);
    return (dt) => {
      const situacao = rota.andar(dt);
      if (situacao === 'andando') {
        velocidade = rapidez;
        rumo = Math.atan2(rota.passo.x, rota.passo.z);
      }
      return situacao;
    };
  }
  const durante = (segundos) => (dt) => { segundos -= dt; return segundos <= 0; };

  // O alvo se mexe: o caminho é refeito no meio, até o tempo acabar.
  function perseguir(id, por, escolher) {
    let resta = por;
    let refazer = 0;
    let andar = null;
    return (dt) => {
      const p = pessoa(id);
      resta -= dt;
      refazer -= dt;
      if (!p || resta <= 0) return true;
      if (refazer <= 0) {
        refazer = distancia(p) < COLADA ? 0 : REFAZER;
        andar = escolher(p);
      }
      if (!andar) virarPara(p);
      else if (andar(dt) !== 'andando') refazer = 0;
      return false;
    };
  }

  // Começa um passo. Devolve andar(dt) → acabou?, ou null se ele não leva tempo.
  const COMECAR = {
    ir({ ir, ritmo }) {
      const p = onde(ir);
      const nomeado = typeof ir === 'string' ? ir : 'esse ponto';
      if (!p) { contar(`Não sei onde fica: ${nomeado}.`); return null; }
      const alguem = typeof ir === 'string' && pessoa(ir);
      const achar = () => (alguem ? caminhoPertoDe(p) : caminhoAte(p) ?? caminhoPertoDe(p)); // lugar ocupado: fica ao lado
      const pontos = achar();
      if (!pontos) { contar(`Não achei caminho: ${nomeado}.`); return null; }
      let andar = seguirPontos(pontos, RITMO[ritmo]);
      let refez = false;
      return (dt) => {
        const situacao = andar(dt);
        if (situacao === 'andando') return false;
        if (situacao === 'travou') {
          const outro = !refez && achar();
          refez = true;
          if (outro) { andar = seguirPontos(outro, RITMO[ritmo]); return false; }
          contar(`Parei no meio do caminho: ${nomeado}.`);
          return true;
        }
        if (alguem) virarPara(pessoa(ir) ?? p);
        contar(`Você chegou: ${nomeado}.`);
        return true;
      };
    },
    seguir({ seguir, por, ritmo }) {
      if (!pessoa(seguir)) { contar(`Não vi aqui: ${seguir}.`); return null; }
      let alcancou = false;
      return perseguir(seguir, por, (p) => {
        const junto = distancia(p) < AO_LADO;
        if (junto && !alcancou) contar(`Você alcançou: ${seguir}.`);
        alcancou ||= junto;
        if (junto && !(p.v > 0)) return null; // parou: ela para ao lado
        const pontos = caminhoPertoDe(p, MIRA);
        return pontos && seguirPontos(pontos, junto ? Math.min(p.v, RITMO[ritmo]) : RITMO[ritmo]); // junto, no passo dele
      });
    },
    fugir({ fugir, por }) {
      if (!pessoa(fugir)) { contar(`Não vi aqui: ${fugir}.`); return null; }
      return perseguir(fugir, por, (p) => {
        let melhor = null;
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          const q = { x: posicao.x + Math.sin(a) * 4, z: posicao.z + Math.cos(a) * 4 };
          const longe = Math.hypot(q.x - p.x, q.z - p.z);
          if (melhor && longe <= melhor.longe) continue;
          const pontos = caminhoAte(q);
          if (pontos) melhor = { longe, pontos };
        }
        return melhor && seguirPontos(melhor.pontos, RITMO.correndo);
      });
    },
    olhar({ olhar }) {
      const p = onde(olhar);
      if (!p) { contar(`Não sei onde fica: ${typeof olhar === 'string' ? olhar : 'esse ponto'}.`); return null; }
      virarPara(p);
      return durante(0.4);
    },
    virar({ virar }) { rumo += (virar * Math.PI) / 180; return durante(0.4); },
    gesto(pedido) { fazer(pedido); return durante(DURACAO[pedido.gesto]); },
    // Ela fala andando. Só espera se o próximo passo também é fala: senão uma cobriria a outra.
    falar(pedido) {
      fazer(pedido);
      return plano[0]?.falar ? durante(limitar(pedido.falar.length * 0.055, 1.2, 6) + 1) : null;
    },
    expressao(pedido) { fazer(pedido); return null; },
    esperar({ esperar }) { return durante(esperar); },
  };

  const estar = () => ({
    x: +posicao.x.toFixed(2), z: +posicao.z.toFixed(2), giro: +Math.atan2(Math.sin(rumo), Math.cos(rumo)).toFixed(2), v: velocidade,
  });
  function noticiar() {
    const lugarDela = estar();
    const noticia = JSON.stringify(lugarDela);
    if (noticia === ultimaNoticia) return;
    ultimaNoticia = noticia;
    mandar(lugarDela, reflexo);
  }

  function proximo() {
    atual = null;
    while (!atual && plano.length) {
      const passo = plano.shift();
      reflexo = Boolean(passo.reflexo);
      const andar = COMECAR[verbo(passo)](passo);
      if (andar && !andar(INSTANTE)) atual = { passo, andar };
    }
    if (!atual) {
      parar();
      aoMudar('acabou');
    } else if (!plano.length) aoMudar('ultimo');
  }

  // frente e lado em metros por segundo (mais é para a esquerda dela), giro em radianos por segundo.
  function dirigir(dt) {
    const { frente, lado, giro } = volante;
    rumo += giro * dt;
    const rapidez = Math.hypot(frente, lado);
    if (!rapidez) return;
    const [s, c] = [Math.sin(rumo), Math.cos(rumo)];
    const [x, z] = [posicao.x, posicao.z];
    colisao.mover(posicao, (s * frente + c * lado) * dt, (c * frente - s * lado) * dt, { raio: RAIO });
    if (Math.hypot(posicao.x - x, posicao.z - z) > 1e-4) velocidade = +Math.min(rapidez, RITMO.correndo).toFixed(2);
  }

  function parar() {
    clearInterval(relogio);
    relogio = null;
    volante = null;
    velocidade = 0;
  }

  function tique() {
    const agora = Date.now();
    const dt = Math.min((agora - antes) / 1000, 0.5);
    antes = agora;
    velocidade = 0;
    verVizinhos();
    if (volante) {
      if (agora < volante.ate) dirigir(dt);
      else {
        parar();
        aoMudar('parou');
      }
    } else if (!atual || atual.andar(dt)) proximo();
    noticiar();
  }

  // juntar: emenda no plano de agora em vez de trocar. Plano vazio: parar. Devolve os avisos do que ficou de fora.
  // deReacao: os passos vêm de uma reação; o que eles fizerem não provoca outras reações.
  function agir(pedido, juntar = false, deReacao = false) {
    const { passos, avisos } = limparPlano(pedido);
    if (pedido.length && !passos.length) return avisos; // nada serviu: segue com o que estava fazendo
    if (deReacao) for (const passo of passos) passo.reflexo = true;
    if (juntar && atual) {
      plano = [...plano, ...passos].slice(0, PASSOS);
      return avisos;
    }
    plano = passos;
    atual = null;
    volante = null;
    reflexo = deReacao;
    antes = Date.now();
    relogio ??= setInterval(tique, TIQUE);
    tique();
    return avisos;
  }

  // A mente dirige o corpo direto: larga o plano e anda enquanto os comandos chegarem.
  function guiar({ frente, lado, giro }) {
    let f = numero(frente, -RITMO.correndo, RITMO.correndo, 0);
    let l = numero(lado, -RITMO.correndo, RITMO.correndo, 0);
    const exagero = Math.hypot(f, l) / RITMO.correndo;
    if (exagero > 1) { f /= exagero; l /= exagero; }
    plano = [];
    atual = null;
    reflexo = false;
    if (!volante) antes = Date.now(); // o movimento começa agora, não desde o último tique
    volante = { frente: f, lado: l, giro: numero(giro, -GIRO_MAXIMO, GIRO_MAXIMO, 0), ate: Date.now() + VOLANTE_VALE };
    relogio ??= setInterval(tique, TIQUE);
  }

  return {
    agir,
    guiar,
    estar,
    virarPara(p) { reflexo = false; virarPara(p); noticiar(); },
    get livre() { return !atual && !volante; },
    get noFim() { return !plano.length; }, // no último passo, ou parada
    // Em palavras, para a mente: "ir fonte", "gesto dancar"; null se parada.
    get fazendo() {
      if (volante) return 'volante';
      if (!atual) return null;
      const v = verbo(atual.passo);
      const alvo = atual.passo[v];
      return `${v} ${typeof alvo === 'object' ? `${alvo.x}, ${alvo.z}` : alvo}`;
    },
  };
}
