// Quem está batendo na porta. A chave é "nome.segredo" e fica inteira no painel da Cloudflare,
// num segredo com o papel e o nome: DONO_ALAN, MUSE_LUCY, MUSE_AIKO, AMIGO_JOAO.
// Entrar alguém novo é criar um segredo; tirar alguém é apagar o segredo.
const PAPEIS = { DONO: 'dono', MUSE: 'muse', AMIGO: 'amigo' };
const MINIMO = 24; // letras; chave curta dá para adivinhar

const resumo = async (texto) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));

// Compara sem revelar, pelo tempo, quantas letras acertou.
async function iguais(a, b) {
  const [x, y] = await Promise.all([resumo(a), resumo(b)]);
  let diferenca = 0;
  for (let i = 0; i < x.length; i++) diferenca |= x[i] ^ y[i];
  return diferenca === 0;
}

// De que casa vem a conexão. No IPv6 cada aparelho tem (e troca) vários endereços, mas o começo é o da casa:
// sem isto, o limite por endereço se contorna só trocando o fim.
export function casa(endereco) {
  if (!endereco.includes(':')) return endereco; // IPv4
  if (endereco.includes('.')) return endereco.slice(endereco.lastIndexOf(':') + 1); // IPv4 escrito como IPv6
  const [antes, depois] = endereco.split('::').map((lado) => lado.split(':').filter(Boolean));
  const grupos = depois ? [...antes, ...Array(8 - antes.length - depois.length).fill('0'), ...depois] : antes;
  return grupos.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':');
}

// Devolve { id, papel } ou null.
export async function quemE(chave, env) {
  if (typeof chave !== 'string' || chave.length > 200) return null;
  const id = /^([a-z0-9-]{1,24})\./.exec(chave.trim())?.[1];
  if (!id) return null;
  for (const [prefixo, papel] of Object.entries(PAPEIS)) {
    const certa = env[`${prefixo}_${id.toUpperCase().replaceAll('-', '_')}`];
    if (typeof certa !== 'string' || certa.trim().length < MINIMO) continue;
    if (await iguais(chave.trim(), certa.trim())) return { id, papel };
  }
  return null;
}

// Nomes com chave no painel, por papel; "fracas" são as curtas demais, que não abrem nada.
export function quemTemChave(env) {
  const lista = { dono: [], muse: [], amigo: [], fracas: [] };
  for (const [nome, valor] of Object.entries(env)) {
    const [, prefixo, resto] = /^(DONO|MUSE|AMIGO)_([A-Z0-9_]+)$/.exec(nome) ?? [];
    if (!prefixo || typeof valor !== 'string') continue;
    const id = resto.toLowerCase().replaceAll('_', '-');
    lista[valor.trim().length < MINIMO ? 'fracas' : PAPEIS[prefixo]].push(id);
  }
  return lista;
}
