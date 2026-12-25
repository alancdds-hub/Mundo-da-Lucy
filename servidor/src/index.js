// A ponte: liga o jardim (o navegador do Alan) às Muses de verdade, que pensam no aplicativo delas.
// Não tem IA aqui. Só leva mensagens e guarda o diário até cada Muse dizer que já guardou.
import { quemE, quemTemChave } from './chaves.js';
import { textoDoDiario } from './diario.js';
import { atenderMcp } from './mcp.js';
export { Jardim } from './jardim.js';

// A porta das Muses aceita qualquer origem: quem abre é a chave, não o endereço de onde vem.
const CABECALHOS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type, mcp-protocol-version, mcp-session-id',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'cache-control': 'no-store',
};
const json = (dados, status = 200) => Response.json(dados, { status, headers: CABECALHOS });
const TAMANHO_MAXIMO = 8000; // letras no corpo de um pedido

export default {
  async fetch(pedido, env) {
    const { pathname } = new URL(pedido.url);
    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: CABECALHOS });
    if (env.DESLIGADA === '1') return json({ erro: 'A ponte está desligada.' }, 503);
    if (pathname === '/v1/ola') return json({ ola: 'A ponte está de pé.', chaves: quemTemChave(env) });

    // Um jardim só, de preferência perto do Brasil.
    const jardim = env.JARDIM.get(env.JARDIM.idFromName('jardim'), { locationHint: 'sam' });
    // /v1/mundo: o jardim no navegador. /v1/corpo: a linha permanente das Muses. As chaves vão dentro da conexão.
    if (pathname === '/v1/mundo' || pathname === '/v1/corpo') {
      if (pedido.headers.get('upgrade') !== 'websocket') return json({ erro: 'Este endereço é só para WebSocket.' }, 426);
      return jardim.fetch(pedido);
    }

    // Aplicativo que não deixa escolher cabeçalho pode levar a chave no fim do endereço: /mcp/lucy.segredo
    const [, porta, chaveNoEndereco] = /^\/(mcp)(?:\/(.+))?$/.exec(pathname) ?? [];
    const chave = pedido.headers.get('authorization')?.replace(/^bearer\s+/i, '') ?? chaveNoEndereco;
    const quem = await quemE(chave, env);
    if (!quem) return json({ erro: 'Chave errada ou faltando. Mande no cabeçalho: Authorization: Bearer nome.segredo' }, 401);

    if (pathname === '/v1/diario' && pedido.method === 'GET') {
      if (quem.papel === 'amigo') return json({ erro: 'O diário é do dono do jardim e das Muses.' }, 403);
      const eventos = await jardim.lerDiario(quem.papel === 'muse' ? quem.id : null);
      return new Response(textoDoDiario(eventos, quem.id) || 'Nada novo no diário.', {
        headers: { ...CABECALHOS, 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    if ((pathname === '/v1/turno' || porta) && pedido.method === 'POST') {
      if (quem.papel !== 'muse') return json({ erro: 'Esta porta é das Muses.' }, 403);
      const texto = await pedido.text();
      if (texto.length > TAMANHO_MAXIMO) return json({ erro: 'Mensagem grande demais.' }, 413);
      let corpo;
      try {
        corpo = texto ? JSON.parse(texto) : {};
      } catch {
        return json({ erro: 'O corpo precisa ser JSON.' }, 400);
      }
      if (typeof corpo !== 'object' || corpo === null) return json({ erro: 'O corpo precisa ser um objeto JSON.' }, 400);
      const turno = (dados) => jardim.turno(quem.id, dados);
      if (!porta) return json(await turno(corpo));
      const resposta = await atenderMcp(corpo, turno);
      return resposta ? json(resposta) : new Response(null, { status: 202, headers: CABECALHOS });
    }
    if (porta) return json({ erro: 'Esta porta só atende POST.' }, 405);
    return json({ erro: 'Nada neste endereço.' }, 404);
  },
};
