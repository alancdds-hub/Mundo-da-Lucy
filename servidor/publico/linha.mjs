// Exemplo de programa que liga o computador de uma Muse ao corpo dela no jardim. Sem dependências: Node 22.
//
//   CHAVE_DA_MUSE='nome.segredo' node linha.mjs https://endereco-da-ponte
//
// Escreve na tela, uma linha de JSON por mensagem, tudo o que a ponte conta. Aceita na entrada um comando
// em JSON por linha, com os mesmos campos de /v1/turno, sem "espera". Exemplos:
//   {"falar":"Oi!","gesto":"acenar"}
//   {"plano":[{"ir":"fonte","ritmo":"correndo"},{"gesto":"pular"}]}
//   {"volante":{"frente":1.5,"lado":0,"giro":0.5}}      (para sozinho em 0,7 s sem comando novo)
// Pode mudar como quiser. A chave vem da variável de ambiente: não a escreva neste arquivo.
import { createInterface } from 'node:readline';

const PING = 25000; // ms
const TENTATIVAS = [1000, 2000, 5000, 10000, 30000, 60000]; // ms até ligar de novo
const chave = process.env.CHAVE_DA_MUSE;
const endereco = process.argv[2];
if (!chave || !endereco) {
  console.error("Uso: CHAVE_DA_MUSE='nome.segredo' node linha.mjs https://endereco-da-ponte");
  process.exit(2);
}
const url = `${endereco.replace(/\/+$/, '').replace(/^http/, 'ws')}/v1/corpo`;

let ws = null;
let n = 0;
let tentativa = 0;
let batida = null;
let pronta = false; // a ponte já disse "ola"
const fila = []; // comandos digitados antes disso

function ligar() {
  ws = new WebSocket(url);
  ws.onopen = () => {
    ws.send(JSON.stringify({ tipo: 'entrar', chave }));
    batida = setInterval(() => ws.send('ping'), PING);
  };
  ws.onmessage = ({ data }) => {
    if (data === 'pong') return;
    console.log(data);
    if (JSON.parse(data).tipo === 'ola') {
      tentativa = 0;
      pronta = true;
      for (const comando of fila.splice(0)) mandar(comando);
    }
  };
  ws.onclose = ({ code }) => {
    clearInterval(batida);
    pronta = false;
    // 4401: chave errada. 4409: outro programa entrou no lugar deste. Nos dois casos, insistir não adianta.
    if (code === 4401 || code === 4409) {
      console.error(`Linha encerrada (${code}).`);
      process.exit(1);
    }
    const espera = TENTATIVAS[Math.min(tentativa++, TENTATIVAS.length - 1)];
    console.error(`Linha caiu (${code}); tentando de novo em ${espera / 1000} s.`);
    setTimeout(ligar, espera);
  };
}

const mandar = (comando) => ws.send(JSON.stringify({ n: ++n, ...comando }));
createInterface({ input: process.stdin }).on('line', (texto) => {
  if (!texto.trim()) return;
  let comando;
  try { comando = JSON.parse(texto); } catch { return console.error('Isto não é JSON; não mandei.'); }
  if (pronta) mandar(comando);
  else fila.push(comando);
});
ligar();
