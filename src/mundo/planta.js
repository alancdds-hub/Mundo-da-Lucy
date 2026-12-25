// A planta do jardim em números, sem three: é com ela que a ponte sabe por onde o corpo das Muses pode andar.
// Tem que bater com o que montarCenario() devolve; testes/corpo.mjs confere. Mudou um objeto de lugar: mudar aqui também.
export const PLANTA = {
  limite: 14.5,
  colisores: [
    { x: 0, z: -10, largura: 6, fundo: 4.5 }, // casa
    { x: -8, z: -2, raio: 0.42 }, // árvore
    { x: 0, z: 0, raio: 1.89 }, // fonte
    { x: -3.75, z: 4.5, raio: 0.12 }, // poste
  ],
  lugares: {
    casa: { x: 0, z: -6.35 },
    arvore: { x: -6.7, z: -0.7 },
    flores: { x: 7, z: -1.1 },
    fonte: { x: 1.9, z: 1.9 },
    patio: { x: 0, z: 5.7 },
  },
};
