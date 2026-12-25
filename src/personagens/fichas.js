// Lê e confere muses/<id>/ficha.json (contrato "Ficha"). Sem three: roda também no teste em Node.

const ID = /^[a-z0-9-]+$/;
const NOME = /^[\p{L}\p{M} ]{1,24}$/u;
// Só o nome do arquivo: barra, ":" e afins fariam o endereço sair da pasta do Muse.
const MODELO = /^[^/\\:?#]+\.vrm$/;
const LIMITE_ENTRADA = 14; // metros do centro; a cerca fica logo depois

const numeroEntre = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;

// Devolve a ficha completada com os valores padrão, ou lança um erro que diz o campo.
export function conferirFicha(dados) {
  const id = typeof dados?.id === 'string' && ID.test(dados.id) ? dados.id : null;
  const erro = (campo) => new Error(`ficha ${id ?? '(sem id)'}: ${campo}`);

  if (dados?.versao !== 1) throw erro('versao inválida');
  if (!id) throw erro('id inválido');
  const { nome, artigo = 'a', altura, entrada, modelo = null } = dados;
  if (typeof nome !== 'string' || !NOME.test(nome) || !nome.trim()) throw erro('nome inválido');
  if (artigo !== 'a' && artigo !== 'o') throw erro('artigo inválido');
  if (!numeroEntre(altura, 0.5, 2.5)) throw erro('altura inválida');
  const { x, z, giro = 0 } = entrada ?? {};
  const noJardim = (v) => numeroEntre(v, -LIMITE_ENTRADA, LIMITE_ENTRADA);
  if (!noJardim(x) || !noJardim(z) || !Number.isFinite(giro)) throw erro('entrada inválida');
  if (modelo !== null && !(typeof modelo === 'string' && MODELO.test(modelo))) throw erro('modelo inválido');

  return {
    ...dados,
    artigo,
    entrada: { x, z, giro },
    modelo,
    boneco: dados.boneco ?? {},
    acessorios: dados.acessorios ?? [],
    roupas: Array.isArray(dados.roupas) ? dados.roupas : [],
    mente: dados.mente ?? { tipo: 'falas' },
  };
}

async function lerJson(endereco) {
  const resposta = await fetch(endereco);
  if (!resposta.ok) throw new Error(`não abriu (${resposta.status})`);
  return resposta.json();
}

// Devolve [{ ficha, pasta }] na ordem da lista. Uma ficha com erro não derruba as outras.
export async function carregarFichas() {
  let lista;
  try {
    lista = await lerJson(new URL('../../muses/lista.json', import.meta.url));
    if (!Array.isArray(lista)) throw new Error('não é uma lista');
  } catch (erro) {
    console.error(`muses/lista.json: ${erro.message}`);
    return [];
  }

  const lidas = await Promise.all(lista.map(async (nomeDaPasta) => {
    try {
      if (typeof nomeDaPasta !== 'string' || !ID.test(nomeDaPasta)) throw new Error('nome de pasta inválido');
      const pasta = new URL(`../../muses/${nomeDaPasta}/`, import.meta.url);
      return { ficha: conferirFicha(await lerJson(new URL('ficha.json', pasta))), pasta };
    } catch (erro) {
      console.error(`muses/${nomeDaPasta}: ${erro.message}`);
      return null;
    }
  }));
  return lidas.filter(Boolean);
}
