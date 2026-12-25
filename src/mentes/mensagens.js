export const VERSAO = 1;
const LIMITE_FALA = 500; // letras

// Só texto, sem caracteres de controle e com tamanho máximo.
const texto = (v, max) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '';
const nome = (m) => {
  const n = texto(m.nome, 30);
  return n && { nome: n };
};

// O que uma mente pode pedir. Devolve a mensagem limpa, ou null se não servir.
const PEDIDOS = {
  falar: (m) => {
    const t = texto(m.texto, LIMITE_FALA);
    return t && { texto: t };
  },
  pensando: (m) => ({ ativo: m.ativo === true }),
  gesto: nome,
  expressao: nome,
  ir: (m) => Number.isFinite(m.x) && Number.isFinite(m.z) && { x: m.x, z: m.z },
  parar: () => ({}),
};

export function limparPedido(m) {
  if (!m || typeof m !== 'object' || m.v !== VERSAO || !Object.hasOwn(PEDIDOS, m.tipo)) return null;
  const dados = PEDIDOS[m.tipo](m);
  return dados ? { v: VERSAO, tipo: m.tipo, ...dados } : null;
}

export const mensagem = (tipo, dados = {}) => ({ v: VERSAO, tipo, ...dados });
