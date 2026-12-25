// A fileira do alto e o que ela liga: corações, noite, foto e som. O que a pessoa faz ali também é contado às Muses.
import { criarFerramentas } from './interface/ferramentas.js';
import { montarFoto, entregarFoto } from './interface/foto.js';
import { criarSom } from './interface/som.js';
import { criarNoite } from './mundo/noite.js';
import { criarLigacaoDosCoracoes } from './ligacao-coracoes.js';

const PERTO = 5; // metros: a roupa de quem o 👗 troca

// contar(nome, valor, muse): vira lembrança. temPiso(x, z): onde o passo soa em pedra.
export function criarLigacaoDasFerramentas({ cena, objetos, colisao, visitante, muses, tela, temPiso, contar }) {
  const ferramentas = criarFerramentas();
  const som = criarSom();
  for (const tipo of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(tipo, som.ligar); // o navegador exige um toque antes; no celular ele só vale ao levantar o dedo
  document.addEventListener('visibilitychange', () => som.esconder(document.hidden));

  const coracoes = criarLigacaoDosCoracoes({
    cena, colisao, visitante, muses, ferramentas,
    lembrar(total) {
      som.coracao();
      contar('achou-coracao', total);
    },
  });

  const noite = criarNoite(objetos);
  const lua = ferramentas.botao('botao-noite', '🌙', 'Anoitecer ou amanhecer', () => {
    const escura = noite.alternar();
    lua.textContent = escura ? '☀️' : '🌙';
    contar(escura ? 'anoiteceu' : 'amanheceu');
  });

  let querFoto = false;
  ferramentas.botao('botao-foto', '📷', 'Tirar uma foto', () => { querFoto = true; });
  // Chamar logo depois de desenhar o quadro: um instante depois a tela 3D já está em branco.
  async function fotografar() {
    if (!querFoto) return;
    querFoto = false;
    som.foto();
    const hoje = new Date().toLocaleDateString('pt-BR');
    const blob = await montarFoto(tela, `Mundo da Lucy · ${hoje}`);
    if (await entregarFoto(blob, `mundo-da-lucy-${hoje.replaceAll('/', '-')}.jpg`)) contar('tirou-foto');
  }

  const botaoDoSom = ferramentas.botao('botao-som', som.mudo ? '🔇' : '🔊', 'Ligar ou desligar o som', () => {
    botaoDoSom.textContent = som.alternar() ? '🔇' : '🔊';
  });

  // 👗 troca a roupa de quem está mais perto e tem roupas na ficha.
  const vestidas = new Map(); // Muse → número da roupa
  let conferir = 0; // segundos até ver de novo se há alguém por perto
  const armario = ferramentas.botao('botao-roupa', '👗', 'Trocar a roupa', () => {
    const muse = quemTemRoupa();
    if (!muse) return;
    const numero = ((vestidas.get(muse) ?? 0) + 1) % muse.roupas.length;
    vestidas.set(muse, numero);
    muse.vestirRoupa(numero);
    contar('trocou-roupa', null, muse.id);
  });
  const longe = ({ posicao: p }) => Math.hypot(p.x - visitante.posicao.x, p.z - visitante.posicao.z);
  const quemTemRoupa = () => muses.filter((m) => m.roupas.length > 1 && longe(m) < PERTO).sort((a, b) => longe(a) - longe(b))[0];

  function atualizar(dt, conversaAberta) {
    conferir -= dt;
    if (conferir <= 0) {
      conferir = 0.25;
      armario.hidden = !quemTemRoupa();
    }
    ferramentas.mostrar(!conversaAberta);
    noite.atualizar(dt);
    coracoes.atualizar(dt);
    const { x, z } = visitante.posicao;
    som.atualizar(dt, { distanciaDaFonte: Math.hypot(x, z), escura: noite.escura });
    if (visitante.pisou()) som.passo(temPiso(x, z));
  }

  return { atualizar, fotografar, aoFalar: som.fala };
}
