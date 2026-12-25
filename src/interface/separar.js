// Balões que não se cobrem: quem está mais embaixo fica; os outros sobem o necessário.
const VAO = 6; // px entre um e outro

// caixas: [{ x, y, largura, altura }], com x no meio e y na base. Muda o y de quem precisa. topo: até onde pode subir.
export function separar(caixas, topo = 0) {
  const postas = [];
  for (const c of [...caixas].sort((a, b) => b.y - a.y)) {
    for (let vez = 0; vez < caixas.length; vez++) {
      const embaixo = postas.find((p) => Math.abs(p.x - c.x) < (p.largura + c.largura) / 2 + VAO
        && c.y > p.y - p.altura - VAO && c.y - c.altura < p.y + VAO);
      if (!embaixo) break;
      const subir = embaixo.y - embaixo.altura - VAO;
      if (subir - c.altura >= topo) c.y = subir;
      else { // sem lugar em cima: vai para o lado, para longe do outro
        c.x = embaixo.x + Math.sign(c.x - embaixo.x || 1) * ((embaixo.largura + c.largura) / 2 + VAO);
        break;
      }
    }
    postas.push(c);
  }
  return caixas;
}
