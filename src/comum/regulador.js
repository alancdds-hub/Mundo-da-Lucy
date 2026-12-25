// Mede o ritmo do aparelho e escolhe a qualidade: desce quando engasga, sobe quando sobra.
// Também evita desenhar 120 vezes por segundo à toa. Só contas: quem muda a resolução é quem chama.
const JANELA = 2000; // ms de cada medida
const COMECO = 4000; // ms sem medir: o jardim ainda está carregando
const BAIXO = 28; // quadros por segundo; a meta é 30, com um pouco de folga para a medida
const FOLGADO = 55;
const BOAS_PARA_SUBIR = 5; // janelas seguidas
const TELA_RAPIDA = 10; // ms entre quadros; abaixo disto a tela passa de 100 Hz

// niveis: quantas qualidades existem, da melhor (0) para a pior. aoMudar(nivel).
export function criarRegulador({ niveis, aoMudar }) {
  let nivel = 0;
  let teto = 0; // melhor nível ainda permitido: sobe quando ele já engasgou duas vezes
  const quedas = Array(niveis).fill(0);
  let inicio = null;
  let anterior = null;
  let quadros = 0;
  let desenhados = 0;
  let desde = 0;
  let ruins = 0;
  let boas = 0;
  let rapida = false;
  let pular = false;

  function mudar(novo) {
    nivel = novo;
    ruins = boas = 0;
    aoMudar(nivel);
  }

  function julgar(fps) {
    if (fps < BAIXO) {
      boas = 0;
      if (++ruins < 2 || nivel === niveis - 1) return;
      if (++quedas[nivel] >= 2) teto = nivel + 1;
      mudar(nivel + 1);
    } else {
      ruins = 0;
      boas = fps > FOLGADO ? boas + 1 : 0;
      if (boas >= BOAS_PARA_SUBIR && nivel > teto) mudar(nivel - 1);
    }
  }

  // Chamar a cada quadro, com a hora em ms. Devolve false para este quadro não ser desenhado.
  function quadro(agora) {
    inicio ??= agora;
    const intervalo = agora - (anterior ?? agora);
    anterior = agora;
    if (intervalo > 500) { // aba escondida ou pausa: a medida não vale
      quadros = desenhados = 0;
      desde = agora;
      return true;
    }
    quadros++;
    pular = rapida && !pular;
    if (!pular) desenhados++;
    if (agora - inicio < COMECO) {
      quadros = desenhados = 0;
      desde = agora;
    } else if (agora - desde >= JANELA) {
      const media = (agora - desde) / quadros;
      // Só desiste da tela rápida quando ela claramente não é: evita ficar trocando.
      rapida = media < (rapida ? TELA_RAPIDA * 1.3 : TELA_RAPIDA);
      julgar((desenhados * 1000) / (agora - desde));
      quadros = desenhados = 0;
      desde = agora;
    }
    return !pular;
  }

  return { quadro, get nivel() { return nivel; } };
}
