// O que uma Muse percebe em volta do corpo dela: quem está perto, de que lado e onde ficam os lugares.
// Conta pura: não sabe de rede nem de armazenamento.
const A_FRENTE = 25; // graus para cada lado
const ATRAS = 150; // daqui para cima
const MAXIMO = 12; // coisas na lista

const ladoDe = (graus) => (Math.abs(graus) <= A_FRENTE ? 'à frente' : Math.abs(graus) > ATRAS ? 'atrás' : graus > 0 ? 'à esquerda' : 'à direita');

// corpo: { x, z, giro }. nomes: Map id → { x, z, v } de quem mais tem corpo no jardim (gente e Muses).
// lugares: { nome: { x, z } }. graus: 0 é a frente dela; mais é para a esquerda, como em "virar".
export function sentir({ corpo, lugares = {}, nomes = new Map() }) {
  const ver = (nome, { x, z, v }) => {
    const dx = x - corpo.x;
    const dz = z - corpo.z;
    const metros = Math.hypot(dx, dz);
    const volta = metros ? Math.atan2(dx, dz) - corpo.giro : 0;
    const graus = Math.round((Math.atan2(Math.sin(volta), Math.cos(volta)) * 180) / Math.PI) || 0; // "|| 0": nada de -0
    return { nome, metros: +metros.toFixed(1), graus, lado: ladoDe(graus), andando: v > 0 };
  };
  const perto = (a, b) => a.metros - b.metros;
  // Visita não tem nome para a Muse: nem número, nem endereço.
  const gente = [...nomes].map(([id, onde]) => ver(id.startsWith('visita-') ? 'visita' : id, onde)).sort(perto);
  const locais = Object.entries(lugares).map(([nome, onde]) => ver(nome, onde)).sort(perto);
  return [...gente, ...locais].slice(0, MAXIMO);
}
