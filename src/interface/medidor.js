// Abrir com ?fps no fim do endereço mostra quadros por segundo, versão e chamadas de desenho.
export function criarMedidor(renderizador, versao) {
  const caixa = document.createElement('div');
  caixa.id = 'fps';
  caixa.textContent = '… fps';
  document.body.appendChild(caixa);
  let quadros = 0;
  let inicio = performance.now();
  return () => {
    quadros++;
    const agora = performance.now();
    if (agora - inicio < 1000) return;
    const fps = Math.round((quadros * 1000) / (agora - inicio));
    caixa.textContent = `${fps} fps · ${versao} · ${renderizador.info.render.calls} desenhos`;
    quadros = 0;
    inicio = agora;
  };
}
