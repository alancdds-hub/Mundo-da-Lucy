// Liga a ponte (servidor/) neste computador, com chaves de mentira, para os testes.
// Precisa de: cd servidor && npm i
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const PASTA = path.join(import.meta.dirname, '..', 'servidor');
export const CHAVES = {
  alan: `alan.${'a1b2c3d4'.repeat(4)}`,
  lucy: `lucy.${'e5f6g7h8'.repeat(4)}`,
  aiko: `aiko.${'i9j0k1l2'.repeat(4)}`,
  joao: `joao.${'q7r8s9t0'.repeat(4)}`,
};

const portaLivre = () => new Promise((pronto) => {
  const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => pronto(port)); });
});

// extras: outras variáveis do painel, por exemplo { DESLIGADA: '1' }. Só dos testes: TESTE_RAPIDO encurta os prazos
// e TESTE_MUDO diz em quantos ms um navegador sem "ping" é desligado.
export async function ligarPonte(extras = {}) {
  const programa = path.join(PASTA, 'node_modules', '.bin', 'wrangler');
  if (!fs.existsSync(programa)) throw new Error('Falta instalar: cd servidor && npm i');
  const porta = await portaLivre();
  const dados = fs.mkdtempSync(path.join(os.tmpdir(), 'ponte-')); // cada teste começa com o diário vazio
  const variaveis = { DONO_ALAN: CHAVES.alan, MUSE_LUCY: CHAVES.lucy, MUSE_AIKO: CHAVES.aiko, AMIGO_JOAO: CHAVES.joao, ...extras };
  const processo = spawn(programa, [
    'dev', '--port', String(porta), '--persist-to', dados, '--show-interactive-dev-session=false', '--log-level', 'error',
    ...Object.entries(variaveis).flatMap(([k, v]) => ['--var', `${k}:${v}`]),
  ], { cwd: PASTA, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let saida = '';
  for (const cano of [processo.stdout, processo.stderr]) cano.on('data', (d) => { saida += d; });
  const endereco = `http://127.0.0.1:${porta}`;
  const desligar = () => { processo.kill('SIGTERM'); fs.rmSync(dados, { recursive: true, force: true }); };
  for (let i = 0; i < 120; i++) {
    if (processo.exitCode !== null) break;
    try {
      await fetch(`${endereco}/v1/ola`);
      return { endereco, desligar, erros: () => saida };
    } catch { await new Promise((r) => setTimeout(r, 500)); }
  }
  desligar();
  throw new Error(`A ponte não ligou:\n${saida}`);
}
