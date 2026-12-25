// Transforma os acontecimentos do jardim em frases, para a Muse ler e guardar na memória dela.
const FUSO = 'America/Sao_Paulo';

const formatar = (opcoes) => {
  const f = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, ...opcoes });
  return (ms) => f.format(ms);
};
export const hora = formatar({ hour: '2-digit', minute: '2-digit' });
export const dia = formatar({ day: '2-digit', month: '2-digit', year: 'numeric' });

// "ana-julia" → "Ana Julia"
export const nome = (id) => id.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');

// O que se pode fazer no jardim. Só o que está aqui entra no diário: nada de texto livre.
// "a" é com quem foi; ausente quando a ação é só da pessoa.
const ACOES = {
  acenou: (a) => (a ? `acenou para ${a}` : 'acenou'),
  dancou: (a) => (a ? `dançou com ${a}` : 'dançou'),
  pulou: (a) => (a ? `pulou com ${a}` : 'pulou'),
  chamou: (a) => `chamou ${a ?? 'alguém'} para perto`,
  'foi-ate': (a) => `foi até ${a ?? 'alguém'}`,
  'chegou-perto': (a) => `chegou perto de ${a ?? 'alguém'}`,
  'ficou-na-fonte': () => 'ficou um tempo perto da fonte',
  'ficou-na-casa': () => 'ficou um tempo na frente da casa',
  'ficou-na-arvore': () => 'ficou um tempo embaixo da árvore',
  'ficou-nas-flores': () => 'ficou um tempo olhando as flores',
  'achou-coracao': (a, n) => `achou um coração no jardim${n ? ` (${n} de 8)` : ''}`,
  'tirou-foto': () => 'tirou uma foto do jardim',
  'trocou-roupa': (a) => `trocou a roupa de ${a ?? 'alguém'}`,
  anoiteceu: () => 'fez anoitecer no jardim',
  amanheceu: () => 'fez amanhecer no jardim',
};
export const acaoExiste = (texto) => Object.hasOwn(ACOES, texto);

// Uma linha do diário, do ponto de vista de quem lê ("você").
export function linha({ hora: quando, quem, papel, tipo, para, texto, valor }, leitor) {
  const chamar = (id) => (id === leitor ? 'você' : nome(id));
  const sujeito = quem === leitor ? 'Você' : `${nome(quem)}${papel === 'amigo' ? ' (amigo do dono)' : ''}`;
  let frase;
  // As aspas de dentro mudam de forma: senão uma fala poderia fingir que terminou e inventar a linha seguinte.
  if (tipo === 'dito') frase = `disse${para ? ` a ${chamar(para)}` : ''}: “${texto.replace(/[“”]/g, '"')}”`;
  else if (tipo === 'entrou') frase = 'entrou no jardim';
  else if (tipo === 'saiu') frase = `saiu do jardim${valor ? ` (ficou ${valor} min)` : ''}`;
  else if (tipo === 'acao' && acaoExiste(texto)) frase = ACOES[texto](para && chamar(para), valor);
  else return '';
  return `${hora(quando)} ${sujeito} ${frase}`;
}

// Dez pulos seguidos viram uma linha só. Falas nunca se juntam.
const igual = (a, b) => a.tipo === 'acao' && ['quem', 'tipo', 'para', 'texto'].every((k) => a[k] === b[k]) && a.valor === b.valor;

// O diário em texto corrido, com um título por dia.
export function textoDoDiario(eventos, leitor) {
  const linhas = [];
  let ultimoDia = null;
  for (let i = 0; i < eventos.length; i++) {
    const evento = eventos[i];
    let vezes = 1;
    while (i + 1 < eventos.length && igual(evento, eventos[i + 1])) { vezes++; i++; }
    const deste = dia(evento.hora);
    if (deste !== ultimoDia) linhas.push(`${linhas.length ? '\n' : ''}Jardim, ${deste}`);
    ultimoDia = deste;
    const frase = linha(evento, leitor);
    if (frase) linhas.push(vezes > 1 ? `${frase} (${vezes} vezes)` : frase);
  }
  return linhas.join('\n');
}
