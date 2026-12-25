// Corações do dia: conta, guarda no aparelho, avisa as Muses e comemora quando acha todos.
import { criarCoracoes } from './mundo/coracoes.js';
import { QUANTOS } from './comum/esconderijos.js';

const GAVETA = 'mundo-da-lucy-coracoes';

const hoje = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

// Só valem os do dia em que a página abriu; amanhã começa de novo.
function ler(hojeAqui) {
  try {
    const { dia, pegos } = JSON.parse(localStorage.getItem(GAVETA));
    return dia === hojeAqui && Array.isArray(pegos) ? pegos.filter((n) => Number.isInteger(n) && n >= 0 && n < QUANTOS) : [];
  } catch { return []; }
}
const guardar = (dia, pegos) => { try { localStorage.setItem(GAVETA, JSON.stringify({ dia, pegos })); } catch { /* sem gaveta */ } };

export function criarLigacaoDosCoracoes({ cena, colisao, visitante, muses, ferramentas, lembrar }) {
  const dia = hoje(); // fixo: passando da meia-noite, os corações na tela ainda são os de ontem
  const pegos = [...new Set(ler(dia))];
  const contador = ferramentas.botao('coracoes', '', 'Corações achados hoje', () => {});
  const mostrar = () => { contador.textContent = `💗 ${pegos.length}/${QUANTOS}`; };
  mostrar();

  const coracoes = criarCoracoes(cena, {
    semente: dia,
    colisores: colisao.colisores,
    pegos,
    aoPegar(numero, total) {
      pegos.push(numero);
      guardar(dia, pegos);
      mostrar();
      lembrar(total);
      if (total < QUANTOS) return;
      visitante.parar();
      visitante.corpo.gesto('dancar');
      for (const muse of muses) {
        muse.parar();
        muse.corpo.expressao('feliz');
        muse.corpo.gesto('dancar');
      }
    },
  });
  return { atualizar: (dt) => coracoes.atualizar(dt, visitante.posicao) };
}
