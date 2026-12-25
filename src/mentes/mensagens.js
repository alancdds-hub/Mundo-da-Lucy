export const VERSAO = 1;
const LIMITE_FALA = 1000; // letras; o balão mostra o começo e o painel, tudo

// Só texto, com tamanho máximo. Saem os caracteres de controle e os que escondem ou invertem o que está escrito.
const ESCONDIDOS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]+/g;
export const limparTexto = (v, max) =>
  typeof v === 'string' ? v.replace(ESCONDIDOS, ' ').trim().slice(0, max) : '';
const nome = (m) => {
  const n = limparTexto(m.nome, 30);
  return n && { nome: n };
};

// O que uma mente pode pedir. Devolve a mensagem limpa, ou null se não servir.
const PEDIDOS = {
  falar: (m) => {
    const t = limparTexto(m.texto, LIMITE_FALA);
    return t && { texto: t };
  },
  pensando: (m) => ({ ativo: m.ativo === true }),
  gesto: nome,
  expressao: nome,
  // Para um lugar com nome ("fonte") ou para um ponto do chão.
  ir: (m) => {
    const lugar = limparTexto(m.lugar, 30);
    if (lugar) return { lugar };
    return Number.isFinite(m.x) && Number.isFinite(m.z) && { x: m.x, z: m.z };
  },
  parar: () => ({}),
};

export function limparPedido(m) {
  if (!m || typeof m !== 'object' || m.v !== VERSAO || !Object.hasOwn(PEDIDOS, m.tipo)) return null;
  const dados = PEDIDOS[m.tipo](m);
  return dados ? { v: VERSAO, tipo: m.tipo, ...dados } : null;
}

export const mensagem = (tipo, dados = {}) => ({ v: VERSAO, tipo, ...dados });
