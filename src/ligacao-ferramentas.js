// A fileira do alto e o que ela liga: corações, noite e foto. O que a pessoa faz ali também é contado às Muses.
import { criarFerramentas } from './interface/ferramentas.js';
import { montarFoto, entregarFoto } from './interface/foto.js';
import { criarNoite } from './mundo/noite.js';
import { criarLigacaoDosCoracoes } from './ligacao-coracoes.js';

// contar(nome, valor): vira lembrança.
export function criarLigacaoDasFerramentas({ cena, objetos, colisao, visitante, muses, tela, contar }) {
  const ferramentas = criarFerramentas();

  const coracoes = criarLigacaoDosCoracoes({
    cena, colisao, visitante, muses, ferramentas,
    lembrar: (total) => contar('achou-coracao', total),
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
    const hoje = new Date().toLocaleDateString('pt-BR');
    const blob = await montarFoto(tela, `Mundo da Lucy · ${hoje}`);
    if (await entregarFoto(blob, `mundo-da-lucy-${hoje.replaceAll('/', '-')}.jpg`)) contar('tirou-foto');
  }

  function atualizar(dt, conversaAberta) {
    ferramentas.mostrar(!conversaAberta);
    noite.atualizar(dt);
    coracoes.atualizar(dt);
  }

  return { atualizar, fotografar };
}
