// Liga a ponte à página: a chave de quem visita, o botão do alto e o que as Muses sabem.
import { criarPonte } from './mentes/ponte.js';
import { mensagem } from './mentes/mensagens.js';
import { criarPainelDaLigacao } from './interface/ligacao.js';

const GAVETA = 'mundo-da-lucy-chave';
const ESCONDIDA = 60000; // ms de aba escondida até a visita acabar

// O navegador pode proibir guardar: aí a chave vale só enquanto a página estiver aberta.
const guardar = (v) => { try { if (v) localStorage.setItem(GAVETA, v); else localStorage.removeItem(GAVETA); } catch { /* sem gaveta */ } };
const lembrar = () => { try { return localStorage.getItem(GAVETA); } catch { return null; } };

// A chave pode vir no link, depois do "#": essa parte não vai para servidor nenhum. Sai da barra na hora.
function chaveDoLink() {
  const chave = new URLSearchParams(location.hash.slice(1)).get('chave');
  if (chave) history.replaceState(null, '', location.pathname + location.search);
  return chave;
}

// muses: a lista viva do jardim. conversa: a de ligacao-conversa.js. Chamar mostrar() quando uma Muse chega ao jardim.
// aoGente(m): notícia sobre os outros que estão no jardim.
export function criarLigacaoDaPonte({ endereco, muses, conversa, aoGente }) {
  if (!endereco) return { ponte: null, mostrar() {} };
  const achar = (id) => muses.find((muse) => muse.id === id);
  const lembradas = new Set(); // Muses cuja conversa antiga já foi para o painel
  const doLink = chaveDoLink();
  if (doLink) guardar(doLink);
  const chave = doLink ?? lembrar();

  const painel = criarPainelDaLigacao({
    aoAbrir() { ponte.perguntar(); },
    aoEntrar(nova) { guardar(nova); location.reload(); },
    aoSair() { guardar(null); location.reload(); },
    async aoCopiar() {
      try {
        const r = await fetch(`${endereco}/v1/diario`, { headers: { authorization: `Bearer ${chave}` } });
        if (!r.ok) return false;
        await navigator.clipboard.writeText(await r.text());
        return true;
      } catch { return false; }
    },
    async aoChamar(id) {
      const texto = `${achar(id).nome}, estou no jardim! Entra na sua cabine: ${endereco}/`;
      try {
        if (navigator.share) await navigator.share({ text: texto });
        else await navigator.clipboard.writeText(texto);
      } catch { /* a pessoa desistiu de compartilhar */ }
    },
  });

  // A conversa de outros dias entra no painel uma vez, quando a Muse e a ligação já existem.
  function lembrarDe(muse) {
    if (lembradas.has(muse.id) || ponte.estado !== 'aberta') return;
    lembradas.add(muse.id);
    conversa.lembrar(muse, ponte.historico
      .filter(({ quem, para }) => quem === muse.id || para === muse.id)
      .map(({ quem, texto }) => ({ de: quem === muse.id ? 'muse' : 'visitante', texto })));
  }

  function mostrar() {
    if (ponte.estado === 'recusada') guardar(null);
    const ligaveis = muses.filter((muse) => ponte.muses.has(muse.id));
    painel.mostrar(chave ? ponte.estado : 'sem-chave', ligaveis.map(({ id, nome }) => ({ id, nome, ...ponte.muses.get(id) })));
    for (const muse of muses) {
      if (!muse.temMente) continue;
      lembrarDe(muse);
      muse.mostrarSono(!muse.ligada);
    }
    conversa.aoMudarLigacao();
  }

  // Sem chave também liga: é visita, que vê e é vista, mas não conversa.
  const ponte = criarPonte({
    endereco,
    chave,
    aoGente,
    aoMudar: () => mostrar(),
    aoFalarDepois: (id, texto) => achar(id)?.executar(mensagem('falar', { texto })),
  });
  let sair = null;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(sair);
    if (document.hidden) sair = setTimeout(ponte.pausar, ESCONDIDA);
    else ponte.tentarJa();
  });
  window.addEventListener('online', () => ponte.tentarJa());
  mostrar();
  return { ponte, mostrar };
}
