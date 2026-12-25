// Monta o jardim: o que existe, onde fica e o que cada coisa tem de especial. Posições da planta em docs/ETAPA-1.md.
import { criarCeuChao } from './ceu-chao.js';
import { criarCasa } from './casa.js';
import { criarPlantas } from './plantas.js';
import { criarFonte } from './fonte.js';
import { criarPatio } from './patio.js';
import { criarBichos } from './bichos.js';

export function montarCenario(cena) {
  const jardim = criarPlantas(cena, -8, -2);
  const patio = criarPatio(cena);
  const objetos = [criarCeuChao(cena), criarCasa(cena, 0, -10), jardim, criarFonte(cena, 0, 0), patio, criarBichos(cena)];
  return {
    objetos,
    limite: jardim.limite,
    colisores: objetos.flatMap((o) => o.colisores ?? []),
    tapaVisao: objetos.flatMap((o) => o.tapaVisao ?? []),
    lugares: Object.assign({}, ...objetos.map((o) => o.lugares)),
    temPiso: patio.temPiso,
  };
}
