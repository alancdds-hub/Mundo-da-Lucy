// O que a Muse decidiu de antemão fazer quando algo acontece: acontece na hora, sem esperar a mente pensar.
// Ela escreve, troca e apaga as regras; aqui elas só são conferidas e cumpridas. Não sabe de rede nem de armazenamento.
import { limparTexto } from '../../src/mentes/mensagens.js';
import { limparPlano } from './corpo.js';

export const QUANDOS = ['chamou', 'foi-ate', 'chegou-perto', 'foi-embora', 'acenou', 'dancou', 'pulou', 'falou', 'entrou'];
export const MAXIMO = 12; // reações
export const PASSOS_POR_REACAO = 6;
const DESCANSO = 3000; // ms até a mesma reação valer de novo
export const PERTO = 2.5; // metros: daqui para dentro "chegou perto"…
export const LONGE = 4; // …desde que antes estivesse para lá disto

// As de quem nunca escreveu nenhuma: o que o jardim já fazia sozinho.
export const PADRAO = [
  { quando: 'chamou', fazer: [{ ir: 'visita', ritmo: 'passeando' }] },
  { quando: 'foi-ate', fazer: [{ olhar: 'visita' }] },
  { quando: 'acenou', fazer: [{ gesto: 'acenar' }] },
  { quando: 'dancou', fazer: [{ gesto: 'dancar' }] },
  { quando: 'pulou', fazer: [{ gesto: 'pular' }] },
];

const nome = (v) => limparTexto(v, 30).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // "João" → "joao"

// Devolve { reacoes, avisos }: a lista nova inteira, só com o que dá para cumprir.
export function limparReacoes(lista) {
  const reacoes = [];
  const avisos = [];
  lista.slice(0, MAXIMO).forEach((regra, i) => {
    const quando = nome(regra?.quando);
    const fazer = Array.isArray(regra?.fazer) ? regra.fazer : [];
    const plano = limparPlano(fazer.slice(0, PASSOS_POR_REACAO));
    if (!QUANDOS.includes(quando) || !plano.passos.length) {
      avisos.push(`Reação ${i + 1} não entendida; pulei.`);
      return;
    }
    if (plano.avisos.length) avisos.push(`Reação ${i + 1}: ${plano.avisos.join(' ')}`);
    if (fazer.length > PASSOS_POR_REACAO) avisos.push(`Reação ${i + 1} com mais de ${PASSOS_POR_REACAO} passos: fiquei com os primeiros.`);
    const quem = nome(regra.quem);
    reacoes.push({ quando, ...(quem && quem !== 'visita' && { quem }), fazer: plano.passos, ...(regra.corta === true && { corta: true }) });
  });
  if (lista.length > MAXIMO) avisos.push(`Mais de ${MAXIMO} reações: fiquei com as primeiras.`);
  return { reacoes, avisos };
}

// A regra que vale para o que aconteceu: a que diz o nome de quem provocou ganha da que vale para qualquer um.
export function escolher(reacoes, quando, quem) {
  const servem = reacoes.filter((r) => r.quando === quando);
  return servem.find((r) => r.quem === quem) ?? servem.find((r) => !r.quem) ?? null;
}

// "visita", nas regras, é quem provocou. O que ela disser na hora vai para essa pessoa.
export function passosPara(regra, quem, { muda = false } = {}) {
  const trocar = (v) => (v === 'visita' ? quem : v);
  return regra.fazer.filter((p) => !(muda && p.falar)).map((passo) => {
    const novo = { ...passo };
    for (const verbo of ['ir', 'seguir', 'fugir', 'olhar']) if (novo[verbo] !== undefined) novo[verbo] = trocar(novo[verbo]);
    if (novo.falar) novo.para = trocar(novo.para) ?? quem;
    return novo;
  });
}

// Guarda só a hora em que cada reação valeu por último.
export function criarReflexos(agora = Date.now) {
  const quando_ = new Map(); // "muse quando quem" → hora
  const chave = (muse, regra) => `${muse} ${regra.quando} ${regra.quem ?? ''}`;
  return {
    // muda: a mente não está ligada, então ninguém fala no lugar dela. Devolve a regra cumprida, ou null.
    reagir({ muse, corpo, regras, quando, quem, muda }) {
      const regra = escolher(regras, quando, quem);
      if (!regra || (!regra.corta && !corpo.livre)) return null;
      if (agora() - (quando_.get(chave(muse, regra)) ?? -Infinity) < DESCANSO) return null;
      const passos = passosPara(regra, quem, { muda });
      if (!passos.length) return null;
      quando_.set(chave(muse, regra), agora());
      corpo.agir(passos, false, true);
      return regra;
    },
    // Lista nova: o descanso das antigas não vale para ela.
    esquecer(muse) { for (const k of quando_.keys()) if (k.startsWith(`${muse} `)) quando_.delete(k); },
  };
}

// antes: estava perto (true), longe (false) ou ainda não se sabe (undefined). Entre PERTO e LONGE nada muda.
export function proximidade(antes, metros) {
  const perto = metros < PERTO ? true : metros > LONGE ? false : antes;
  const aconteceu = antes === undefined || perto === antes ? null : perto ? 'chegou-perto' : 'foi-embora';
  return { perto, aconteceu };
}
