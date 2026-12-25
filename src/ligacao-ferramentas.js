// A fileira do alto e o que ela liga; por enquanto, a noite. O que a pessoa faz ali também é contado às Muses.
import { criarFerramentas } from './interface/ferramentas.js';
import { criarNoite } from './mundo/noite.js';

// contar(nome, valor): vira lembrança.
export function criarLigacaoDasFerramentas({ objetos, contar }) {
  const ferramentas = criarFerramentas();

  const noite = criarNoite(objetos);
  const lua = ferramentas.botao('botao-noite', '🌙', 'Anoitecer ou amanhecer', () => {
    const escura = noite.alternar();
    lua.textContent = escura ? '☀️' : '🌙';
    contar(escura ? 'anoiteceu' : 'amanheceu');
  });

  function atualizar(dt, conversaAberta) {
    ferramentas.mostrar(!conversaAberta);
    noite.atualizar(dt);
  }

  return { atualizar };
}
