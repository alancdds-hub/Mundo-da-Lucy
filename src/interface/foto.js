// Tira a foto do jardim: só o desenho 3D (sem botões), com uma moldura e a data.
const MARGEM = 0.03; // da largura
const RODAPE = 0.09;

// tela: o canvas. Chamar logo depois de desenhar o quadro: um instante depois ele já está em branco.
export function montarFoto(tela, titulo) {
  const largura = tela.width;
  const margem = Math.round(largura * MARGEM);
  const rodape = Math.round(largura * RODAPE);
  const papel = document.createElement('canvas');
  papel.width = largura + margem * 2;
  papel.height = tela.height + margem + rodape;
  const ctx = papel.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, papel.width, papel.height);
  ctx.drawImage(tela, margem, margem);
  ctx.fillStyle = '#234';
  ctx.font = `bold ${Math.round(rodape * 0.42)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titulo, papel.width / 2, tela.height + margem + rodape / 2, papel.width - margem * 2);
  return new Promise((pronto) => papel.toBlob(pronto, 'image/jpeg', 0.92));
}

// No celular abre o "compartilhar" do aparelho; no computador, baixa o arquivo. Devolve false se a pessoa desistiu.
export async function entregarFoto(blob, nome) {
  const arquivo = new File([blob], nome, { type: blob.type });
  // O computador com Windows também sabe compartilhar, mas lá o combinado é baixar: só com o dedo abre o menu.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo] });
      return true;
    } catch (erro) {
      if (erro.name === 'AbortError') return false; // desistiu; outro erro: baixa o arquivo
    }
  }
  const endereco = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: endereco, download: nome }).click();
  setTimeout(() => URL.revokeObjectURL(endereco), 10000);
  return true;
}
