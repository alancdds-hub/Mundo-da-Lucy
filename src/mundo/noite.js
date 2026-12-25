// Troca o dia pela noite aos poucos. Cada objeto do cenário que tem noite(quanto) cuida da própria parte.
const DURACAO = 2.5; // segundos

export function criarNoite(objetos) {
  const partes = objetos.filter((o) => o.noite);
  let alvo = 0;
  let quanto = 0;

  function atualizar(dt) {
    if (quanto === alvo) return;
    const passo = dt / DURACAO;
    quanto = alvo > quanto ? Math.min(alvo, quanto + passo) : Math.max(alvo, quanto - passo);
    for (const parte of partes) parte.noite(quanto * quanto * (3 - 2 * quanto));
  }

  return {
    atualizar,
    // Devolve true quando vai anoitecer.
    alternar() { alvo = alvo ? 0 : 1; return alvo === 1; },
    get escura() { return alvo === 1; },
  };
}
