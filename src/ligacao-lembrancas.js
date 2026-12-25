// O que a pessoa faz no jardim vira lembrança das Muses: gestos, chamados e onde ela ficou.
// Só nomes prontos vão para a ponte; as frases são escritas lá (servidor/src/diario.js).
const GESTOS = { acenar: 'acenou', dancar: 'dancou', pular: 'pulou' };
const LUGARES = { fonte: 'ficou-na-fonte', casa: 'ficou-na-casa', arvore: 'ficou-na-arvore', flores: 'ficou-nas-flores' };
const PERTO = 3; // metros do lugar
const FICOU = 20; // segundos parado ali para contar
const DE_NOVO = 600; // segundos até o mesmo lugar contar outra vez

// lugares: { fonte: { x, z }, … }, juntados do cenário. ponte pode ser null (visita sem chave).
export function criarLembrancas({ ponte, visitante, lugares }) {
  const contados = new Map(); // lugar → há quantos segundos foi contado
  let onde = null;
  let tempo = 0;

  function atualizar(dt) {
    if (!ponte) return;
    for (const [lugar, ha] of contados) contados.set(lugar, ha + dt);
    let achado = null;
    for (const lugar of Object.keys(LUGARES)) {
      const p = lugares[lugar];
      if (p && Math.hypot(p.x - visitante.posicao.x, p.z - visitante.posicao.z) < PERTO) achado = lugar;
    }
    tempo = achado === onde ? tempo + dt : 0;
    onde = achado;
    if (!onde || tempo < FICOU || (contados.get(onde) ?? Infinity) < DE_NOVO) return;
    contados.set(onde, 0);
    ponte.fez(LUGARES[onde]);
  }

  return {
    atualizar,
    fezGesto: (nome, muse) => ponte?.fez(GESTOS[nome], muse?.id),
    chamou: (muse) => ponte?.fez('chamou', muse.id),
    foiAte: (muse) => ponte?.fez('foi-ate', muse.id),
  };
}
