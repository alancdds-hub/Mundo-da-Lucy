// Quem mais está no jardim: manda onde estou, mostra os outros e faz as Muses estarem no mesmo lugar para todos.
import { criarOutros } from './jogador/outros.js';
import { criarBoneco } from './personagens/boneco.js';
import { criarPlaca } from './personagens/placa.js';

const ENTRE_NOTICIAS = 0.125; // segundos: 8 por segundo
const MUDOU = 0.02; // metros
const VIROU = 0.05; // radianos
const GESTOS = { acenou: 'acenar', dancou: 'dancar', pulou: 'pular' };
const ROUPAS = ['#d9534f', '#5cb85c', '#f0ad4e', '#8e6fd6', '#3fa7a0', '#d66f9c', '#7a8b99'];
const CABELOS = ['#3b2a20', '#1f1f24', '#8a5a2b', '#c98f3c', '#7a2e2e'];

const sorteio = (id) => [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7); // sempre a mesma aparência para o mesmo nome
const nomeDe = (id, papel) => (papel === 'visita' ? 'Visita' : id.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' '));

// aoMurmurar(muse): ela está falando com outra pessoa.
export function criarLigacaoDaGente({ cena, muses, visitante, camera, aoMurmurar }) {
  let ponte = null;
  let anfitriao = true; // sozinho no jardim, as Muses andam por conta deste navegador
  let falta = 0;
  const mandado = new Map(); // 'eu' ou id da Muse → último lugar mandado
  const guardados = new Map(); // lugar de Muse que ainda não chegou ao jardim
  const achar = (id) => muses.find((muse) => muse.id === id);

  const outros = criarOutros({
    cena,
    criarCorpo({ id, papel }) {
      const n = sorteio(id);
      const corpo = criarBoneco({ altura: 1.6, roupa: ROUPAS[n % ROUPAS.length], cabelo: CABELOS[n % CABELOS.length] });
      const placa = criarPlaca(nomeDe(id, papel));
      placa.position.y = 1.9;
      corpo.raiz.add(placa);
      corpo.raiz.userData.placa = placa;
      return corpo;
    },
  });

  function moverMuse(id, onde) {
    if (achar(id)) achar(id).seguirDeLonge(onde);
    else guardados.set(id, onde);
  }

  const RECEBER = {
    ola({ gente, muses: situacao }) {
      outros.limpar();
      mandado.clear();
      for (const pessoa of gente) outros.chegou(pessoa);
      for (const [id, { onde }] of Object.entries(situacao)) if (onde) moverMuse(id, onde);
    },
    chegou: ({ quem, papel }) => outros.chegou({ id: quem, papel }),
    foi: ({ quem }) => outros.foi(quem),
    onde({ quem, muse, ...onde }) {
      if (muse) moverMuse(muse, onde);
      else outros.noticia(quem, onde);
    },
    fez: ({ quem, nome }) => outros.fez(quem, GESTOS[nome]),
    anfitriao({ voce }) {
      if (anfitriao === voce) return;
      anfitriao = voce;
      if (anfitriao) for (const muse of muses) muse.seguirDeLonge(null);
      mandado.clear();
    },
    chamar({ muse, quem }) {
      const onde = outros.onde(quem);
      if (onde) achar(muse)?.irPertoDe(onde);
    },
    murmurio: ({ muse }) => achar(muse) && aoMurmurar(achar(muse)),
  };

  function mandarLugar(chave, { x, z }, giro, v, extra) {
    const antes = mandado.get(chave);
    if (antes && Math.hypot(x - antes.x, z - antes.z) < MUDOU && Math.abs(giro - antes.giro) < VIROU && v === antes.v) return;
    const lugar = { x: +x.toFixed(2), z: +z.toFixed(2), giro: +giro.toFixed(2), v };
    mandado.set(chave, lugar);
    ponte.mandar({ tipo: 'onde', ...extra, ...lugar });
  }

  function atualizar(dt) {
    outros.atualizar(dt, camera.position);
    if (ponte?.estado !== 'aberta') return RECEBER.anfitriao({ voce: true }); // sem ligação, as Muses andam por conta deste navegador
    falta -= dt;
    if (falta > 0) return;
    falta = ENTRE_NOTICIAS;
    mandarLugar('eu', visitante.posicao, visitante.corpo.raiz.rotation.y, visitante.velocidade);
    if (anfitriao) for (const muse of muses) mandarLugar(muse.id, muse.posicao, muse.corpo.raiz.rotation.y, muse.velocidade, { muse: muse.id });
  }

  // Quem manda no corpo desta Muse agora é a ponte?
  const naPonte = (muse) => !anfitriao && ponte.muses.has(muse.id);

  return {
    naPonte,
    ligar(p) { ponte = p; },
    receber(m) { if (Object.hasOwn(RECEBER, m.tipo)) RECEBER[m.tipo](m); },
    atualizar,
    // Uma Muse entrou no jardim: se já se sabe onde ela está para os outros, vai para lá.
    chegouMuse() { for (const [id, onde] of guardados) if (achar(id)) { guardados.delete(id); if (!anfitriao) achar(id).seguirDeLonge(onde); } },
    // Chamar uma Muse: quem manda no corpo dela é a ponte. Sem ligação, ou Muse que a ponte não conhece: anda por conta daqui.
    chamar(muse) {
      if (!naPonte(muse)) return false;
      ponte.mandar({ tipo: 'chamar', muse: muse.id });
      return true;
    },
  };
}
