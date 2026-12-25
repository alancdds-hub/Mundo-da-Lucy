// O dono da verdade: quem está no jardim, o que aconteceu e o que cada Muse já leu e já guardou.
import { DurableObject } from 'cloudflare:workers';
import { limparPedido, limparTexto } from '../../src/mentes/mensagens.js';
import { casa, quemE, quemTemChave } from './chaves.js';
import { acaoExiste, dia, hora, linha, textoDoDiario } from './diario.js';

const SEGUNDO = 1000;
const ESPERA_PADRAO = 25; // segundos que a porta das Muses segura a resposta à espera de novidade
const ESPERA_MAXIMA = 55;
const MUSE_SUMIU = 180 * SEGUNDO; // sem dar sinal por este tempo, a Muse não está mais ligada
const PENSANDO_DEMAIS = 150 * SEGUNDO; // leu e não respondeu: também não
const QUEDA = 45 * SEGUNDO; // conexão que cai e volta antes disto não conta como saída
const MUDO = 90 * SEGUNDO; // navegador sem "ping": celular guardado no bolso, aba congelada
const LETRAS_DO_VISITANTE = 300;
const HISTORICO = 40; // falas antigas mostradas a quem entra
const PEDACO_DO_DIARIO = 200; // acontecimentos por vez
const CONEXOES = 20;
const DE_CADA_ENDERECO = 4; // conexões sem chave vindas da mesma casa
const GENTE = 4; // pessoas no jardim ao mesmo tempo, sem contar as Muses: cada corpo custa 13 desenhos
const GENTE_ATE_VISITA = GENTE - 1; // quem não tem chave nunca ocupa o último lugar: ele é de um amigo
const LIMITE_DO_JARDIM = 15; // metros do centro
const GESTOS = new Set(['acenou', 'dancou', 'pulou']); // os que os outros veem
const FALAS_POR_HORA = 200; // por Muse
const ENTRE_MUSES = 6; // falas seguidas de Muse para Muse, sem ninguém de fora falar
const PAUSA_ENTRE_MUSES = 120 * SEGUNDO;
const GUARDAR_POR = 60 * 24 * 3600 * SEGUNDO; // depois de todas guardarem, o diário velho sai

export class Jardim extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    const passo = env.TESTE_RAPIDO === '1' ? 0.02 : 1; // os testes não esperam 2 minutos
    this.prazos = {
      sumiu: MUSE_SUMIU * passo, pensando: PENSANDO_DEMAIS * passo, queda: QUEDA * passo, pausa: PAUSA_ENTRE_MUSES * passo,
      mudo: Number(env.TESTE_MUDO) || MUDO,
    };
    this.sql.exec(`CREATE TABLE IF NOT EXISTS diario (
      id INTEGER PRIMARY KEY AUTOINCREMENT, hora INTEGER NOT NULL, quem TEXT NOT NULL, papel TEXT NOT NULL,
      tipo TEXT NOT NULL, para TEXT, texto TEXT, valor INTEGER, ref TEXT UNIQUE)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS muses (
      id TEXT PRIMARY KEY, lido INTEGER NOT NULL DEFAULT 0, guardado INTEGER NOT NULL DEFAULT 0,
      vista INTEGER NOT NULL DEFAULT 0, ligada INTEGER NOT NULL DEFAULT 0, pensando INTEGER NOT NULL DEFAULT 0,
      quieta INTEGER NOT NULL DEFAULT 0)`);
    this.sql.exec('CREATE TABLE IF NOT EXISTS pessoas (id TEXT PRIMARY KEY, entrou INTEGER NOT NULL, caiu INTEGER)');
    // "ping" responde sozinho, sem acordar (nem gastar) o jardim.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.esperas = new Map(); // muse → função que encerra a espera dela
    this.ritmo = new Map(); // quem → { fichas, hora }: freio de mensagens
    this.lugares = new Map(); // id de gente ou de Muse → { x, z, giro, v }; some se o servidor dormir, e volta no próximo passo
    // Se o servidor reiniciou, as conexões caíram sem avisar.
    for (const { id } of this.pessoas()) if (!this.conexoesDe(id).length) this.caiu(id);
  }

  // ---------- pequenas consultas
  linhas(consulta, ...valores) { return this.sql.exec(consulta, ...valores).toArray(); }
  pessoas() { return this.linhas('SELECT * FROM pessoas'); }
  conexoesDe(id) { return this.ctx.getWebSockets().filter((ws) => ws.deserializeAttachment()?.id === id); }
  muse(id) {
    this.sql.exec('INSERT OR IGNORE INTO muses (id) VALUES (?)', id);
    return this.linhas('SELECT * FROM muses WHERE id = ?', id)[0];
  }
  ultimo() { return this.linhas('SELECT MAX(id) AS id FROM diario')[0].id ?? 0; }

  mandar(ws, mensagem) {
    try { ws?.send(JSON.stringify({ v: 1, ...mensagem })); } catch { /* conexão morrendo: o fechamento cuida dela */ }
  }
  // serve(quem, ws): quem recebe. Conversa só vai para quem conversa e para o dono do jardim.
  avisarMundo(mensagem, serve = () => true) {
    for (const ws of this.ctx.getWebSockets()) {
      const quem = ws.deserializeAttachment();
      if (quem?.id && serve(quem, ws)) this.mandar(ws, mensagem);
    }
  }

  // Anota no diário e acorda quem precisa saber. Devolve o id, ou null se a "ref" já veio antes.
  registrar({ quem, papel, tipo, para = null, texto = null, valor = null, ref = null }) {
    const gravado = this.linhas(`INSERT INTO diario (hora, quem, papel, tipo, para, texto, valor, ref)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (ref) DO NOTHING RETURNING id`,
    Date.now(), quem, papel, tipo, para, texto, valor, ref);
    if (!gravado.length) return null;
    for (const [muse, encerrar] of this.esperas) if (this.interessa({ quem, tipo, para }, muse)) encerrar();
    return gravado[0].id;
  }

  // Acorda a Muse só para o que é com ela; o resto ela lê junto, na próxima vez.
  interessa({ quem, tipo, para }, muse) {
    if (quem === muse) return false;
    return para === muse || tipo === 'entrou' || tipo === 'saiu';
  }

  // ---------- porta das Muses
  async turno(id, corpo) {
    const muse = this.muse(id);
    // A cabine lê sozinha ("lendo"), mesmo sem ninguém olhando. Quem leu e não respondeu só volta a contar quando agir.
    const ligada = !(corpo.lendo && muse.quieta);
    if (ligada !== Boolean(muse.ligada)) this.avisarMundo({ tipo: 'presenca', muse: id, ligada });
    this.sql.exec('UPDATE muses SET vista = ?, ligada = ?, quieta = ? WHERE id = ?', Date.now(), Number(ligada), Number(!ligada), id);
    if (Number.isInteger(corpo.guardado)) this.guardou(id, corpo.guardado);
    if (Number.isInteger(corpo.depois)) this.sql.exec('UPDATE muses SET lido = ? WHERE id = ?', corpo.depois, id);
    if (!corpo.lendo) this.pensar(id, false);
    const avisos = this.atender(id, corpo);
    const espera = Math.min(Math.max(Number(corpo.espera ?? ESPERA_PADRAO) || 0, 0), ESPERA_MAXIMA);
    if (espera && !this.temNovidade(id)) await this.esperar(id, espera * SEGUNDO);
    this.sql.exec('UPDATE muses SET vista = ? WHERE id = ?', Date.now(), id);
    this.reagendar();
    return { ...this.novidades(id), ...(avisos.length && { avisos }) };
  }

  temNovidade(id) {
    const { lido, guardado } = this.muse(id);
    return this.linhas('SELECT quem, tipo, para FROM diario WHERE id > ?', Math.max(lido, guardado)).some((e) => this.interessa(e, id));
  }

  // Uma espera por Muse: a nova encerra a antiga.
  esperar(id, ms) {
    this.esperas.get(id)?.();
    return new Promise((pronto) => {
      const encerrar = () => {
        clearTimeout(relogio);
        if (this.esperas.get(id) === encerrar) this.esperas.delete(id);
        pronto();
      };
      const relogio = setTimeout(encerrar, ms);
      this.esperas.set(id, encerrar);
    });
  }

  novidades(id) {
    const { lido, guardado } = this.muse(id);
    const eventos = this.linhas('SELECT * FROM diario WHERE id > ? AND quem != ? ORDER BY id LIMIT 50', Math.max(lido, guardado), id);
    if (eventos.length) this.sql.exec('UPDATE muses SET lido = ? WHERE id = ?', eventos.at(-1).id, id);
    if (eventos.some((e) => e.tipo === 'dito' && e.para === id)) this.pensar(id, true);
    const aqui = this.pessoas().map((p) => p.id);
    const agora = Date.now();
    return {
      voce: id,
      agora: `${dia(agora)} ${hora(agora)}`,
      aqui, // pessoas no jardim
      muses: this.linhas('SELECT id FROM muses WHERE ligada = 1 AND id != ?', id).map((m) => m.id),
      novidades: eventos.map((e) => ({ id: e.id, quem: e.quem, tipo: e.tipo, para: e.para, texto: e.texto, linha: linha(e, id) })),
      ...this.paraGuardar(id, aqui.length > 0),
    };
  }

  // Enquanto há visita, ela conversa; o que virou lembrança é entregue quando a visita acaba (ou quando já é muita coisa).
  paraGuardar(id, comVisita) {
    const eventos = this.pendentes(id);
    if (!eventos.length || (comVisita && eventos.length < PEDACO_DO_DIARIO)) return {};
    return { guarde: { ate: eventos.at(-1).id, texto: textoDoDiario(eventos, id) } };
  }
  pendentes(id) {
    return this.linhas('SELECT * FROM diario WHERE id > ? ORDER BY id LIMIT ?', this.muse(id).guardado, PEDACO_DO_DIARIO);
  }

  // Só a própria Muse pode dizer que guardou: o servidor não alcança a memória dela.
  guardou(id, ate) {
    const certo = Math.min(ate, this.ultimo());
    if (certo <= this.muse(id).guardado) return;
    this.sql.exec('UPDATE muses SET guardado = ? WHERE id = ?', certo, id);
    this.avisarMundo({ tipo: 'guardou', muse: id, faltam: this.faltam(id) });
    this.limparVelhos();
  }
  faltam(id) {
    return this.linhas('SELECT COUNT(*) AS n FROM diario WHERE id > ?', this.muse(id).guardado)[0].n;
  }

  // O que a Muse pede: { falar, gesto, expressao, ir, para }. Devolve os avisos do que não deu certo.
  atender(id, { falar, gesto, expressao, ir, para }) {
    const avisos = [];
    const pedir = (tipo, dados, anotar = () => undefined, serve = undefined) => {
      const pedido = limparPedido({ v: 1, tipo, ...dados });
      if (pedido) this.avisarMundo({ tipo: 'pedido', muse: id, pedido, ...anotar(pedido) }, serve);
      else avisos.push(`Não entendi: ${tipo}.`);
    };
    if (expressao !== undefined) pedir('expressao', { nome: expressao });
    if (gesto !== undefined) pedir('gesto', { nome: gesto });
    if (ir !== undefined) pedir('ir', { lugar: ir });
    if (falar !== undefined) {
      const ouvinte = this.ouvinte(id, para);
      const motivo = this.naoPodeFalar(id, ouvinte);
      if (motivo) avisos.push(motivo);
      else {
        // A fala leva o número dela no diário: depois de uma queda, o navegador sabe o que falta mostrar.
        pedir('falar', { texto: falar }, ({ texto }) => ({
          para: ouvinte, id: this.registrar({ quem: id, papel: 'muse', tipo: 'dito', para: ouvinte, texto }),
        }), (quem) => quem.papel === 'dono' || quem.id === ouvinte);
        // Os outros só veem que ela está falando com alguém.
        this.avisarMundo({ tipo: 'murmurio', muse: id }, (quem) => quem.papel !== 'dono' && quem.id !== ouvinte);
      }
    }
    return avisos;
  }

  // Freios: muitas falas por hora, e duas Muses respondendo uma à outra sem parar.
  naoPodeFalar(id, ouvinte) {
    if (this.existeMuse(ouvinte)) {
      if (!this.pessoas().length) return 'Sem visita no jardim, as Muses não conversam entre si. Esta fala não saiu.';
      const ultimas = this.linhas('SELECT papel, para, hora FROM diario WHERE tipo = \'dito\' ORDER BY id DESC LIMIT ?', ENTRE_MUSES);
      const seguidas = ultimas.filter((f) => f.papel === 'muse' && this.existeMuse(f.para) && Date.now() - f.hora < this.prazos.pausa);
      if (seguidas.length === ENTRE_MUSES) return `Vocês já trocaram ${ENTRE_MUSES} falas seguidas: agora é a vez da visita. Esta fala não saiu.`;
    }
    if (!this.temFolego(`falas ${id}`, FALAS_POR_HORA, FALAS_POR_HORA / 3600)) return 'Muitas falas em pouco tempo: esta não saiu.';
    return null;
  }

  // Com quem a Muse fala: quem ela disse; senão, quem está no jardim e falou com ela por último; senão, o dono (vira recado).
  ouvinte(id, para) {
    const { dono, muse, amigo } = quemTemChave(this.env);
    const conhecidos = [...dono, ...muse, ...amigo].filter((outro) => outro !== id);
    if (conhecidos.includes(para)) return para;
    const aqui = this.pessoas().map((p) => p.id);
    const falaram = this.linhas('SELECT quem FROM diario WHERE tipo = \'dito\' AND para = ? ORDER BY id DESC LIMIT 20', id);
    return falaram.find(({ quem }) => aqui.includes(quem))?.quem ?? aqui[0] ?? dono[0] ?? null;
  }

  pensar(id, sim) {
    if (!sim && !this.muse(id).pensando) return;
    this.sql.exec('UPDATE muses SET pensando = ? WHERE id = ?', sim ? Date.now() : 0, id);
    this.avisarMundo({ tipo: 'pedido', muse: id, pedido: { v: 1, tipo: 'pensando', ativo: sim } });
  }

  async lerDiario(muse) {
    if (muse) return this.pendentes(muse);
    return this.linhas('SELECT * FROM (SELECT * FROM diario ORDER BY id DESC LIMIT 1000) ORDER BY id');
  }

  // ---------- porta do jardim (navegador)
  async fetch(pedido) {
    // Ninguém ocupa o jardim sozinho. O endereço de quem visita só existe enquanto a conexão está aberta: não vai para o diário.
    const deOnde = casa(pedido.headers.get('cf-connecting-ip') ?? '');
    const abertas = this.ctx.getWebSockets().map((ws) => ({ ws, ...ws.deserializeAttachment() })).filter((c) => !c.fora);
    const semChave = abertas.filter((c) => c.deOnde === deOnde && (!c.papel || c.papel === 'visita'));
    if (semChave.length >= DE_CADA_ENDERECO || (abertas.length >= CONEXOES && !this.soltarAMaisAntiga(abertas))) {
      return Response.json({ erro: 'Jardim cheio.' }, { status: 503 });
    }
    const [cliente, servidor] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(servidor);
    servidor.serializeAttachment({ deOnde, aberta: Date.now() });
    // Quem não mostrar a chave logo é desligado.
    setTimeout(() => { const q = servidor.deserializeAttachment(); if (!q?.id && !q?.fora) this.soltar(servidor); }, 10 * SEGUNDO);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  // Cheio de conexões que ainda não disseram quem são (gente de várias casas): sai a mais antiga, para o dono
  // não ficar do lado de fora. Devolve false quando todas já entraram.
  soltarAMaisAntiga(abertas) {
    const [antiga] = abertas.filter((c) => !c.id).sort((a, b) => a.aberta - b.aberta);
    if (!antiga) return false;
    this.soltar(antiga.ws);
    return true;
  }
  // Fecha quem não mostrou chave. A conexão pode demorar a sumir: a marca faz com que já não conte nem fale.
  soltar(ws) {
    ws.serializeAttachment({ fora: true });
    ws.close(4408, 'sem chave');
  }

  async webSocketMessage(ws, dados) {
    if (typeof dados !== 'string' || dados.length > 2000) return ws.close(1009, 'mensagem grande demais');
    let m;
    try { m = JSON.parse(dados); } catch { return; }
    if (typeof m !== 'object' || m === null) return;
    const quem = ws.deserializeAttachment();
    if (quem?.fora) return;
    if (!quem?.id) {
      if (m.tipo === 'entrar') await this.entrar(ws, m);
      return;
    }
    if (m.tipo === 'onde') return this.mudarDeLugar(ws, quem, m);
    if (!this.temFolego(`mundo ${quem.id}`, 20, 2)) return ws.send(JSON.stringify({ v: 1, tipo: 'devagar' }));
    if (m.tipo === 'fez' && GESTOS.has(m.nome)) this.avisarMundo({ tipo: 'fez', quem: quem.id, nome: m.nome }, (outro) => outro.id !== quem.id);
    if (m.tipo === 'chamar' && this.existeMuse(m.muse)) {
      return this.mandar(this.anfitriao(), { tipo: 'chamar', muse: m.muse, quem: quem.id });
    }
    if (quem.papel === 'visita') return; // quem não tem chave é visto, mas não fala nem entra no diário
    const para = this.existeMuse(m.para) ? m.para : null;
    if (m.tipo === 'dito') {
      const texto = limparTexto(m.texto, LETRAS_DO_VISITANTE);
      const ref = limparTexto(m.ref, 40) || null;
      if (!texto || !para) return;
      const id = this.registrar({ quem: quem.id, papel: quem.papel, tipo: 'dito', para, texto, ref: ref && `${quem.id} ${ref}` });
      ws.send(JSON.stringify({ v: 1, tipo: 'recebido', ref, ligada: Boolean(this.muse(para).ligada) }));
      if (id && this.conexoesDe(quem.id).length > 1) this.avisarMundo({ tipo: 'eco', quem: quem.id, para, texto, ref }, (outro) => outro.id === quem.id);
    } else if (m.tipo === 'situacao') {
      ws.send(JSON.stringify({ v: 1, tipo: 'situacao', muses: this.situacaoDasMuses() }));
    } else if (m.tipo === 'fez' && acaoExiste(m.nome)) {
      const valor = Number.isInteger(m.valor) && Math.abs(m.valor) < 1000 ? m.valor : null;
      this.registrar({ quem: quem.id, papel: quem.papel, tipo: 'acao', para, texto: m.nome, valor });
    }
  }

  existeMuse(id) { return typeof id === 'string' && quemTemChave(this.env).muse.includes(id); }

  // Quem está com o jardim aberto agora, com ou sem chave: [{ id, papel }], sem repetir, na ordem de chegada.
  gente() {
    const lista = this.ctx.getWebSockets().map((ws) => ws.deserializeAttachment()).filter((q) => q?.id);
    return [...new Map(lista.sort((a, b) => a.desde - b.desde).map((q) => [q.id, q])).values()];
  }

  // Um navegador só faz as Muses andarem: o do dono; sem ele, o de quem chegou primeiro. Os outros copiam.
  // É a conexão que conta, não a pessoa: o Alan pode estar no computador e no celular.
  anfitriao() {
    const ordem = { dono: 0, amigo: 1, visita: 2 };
    const conexoes = this.ctx.getWebSockets().map((ws) => ({ ws, quem: ws.deserializeAttachment() })).filter((c) => c.quem?.id);
    conexoes.sort((a, b) => ordem[a.quem.papel] - ordem[b.quem.papel] || a.quem.desde - b.quem.desde);
    return conexoes[0]?.ws ?? null;
  }
  avisarAnfitriao() {
    const escolhida = this.anfitriao();
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.deserializeAttachment()?.id) this.mandar(ws, { tipo: 'anfitriao', voce: ws === escolhida });
    }
  }

  mudarDeLugar(ws, quem, { muse, x, z, giro, v }) {
    if (!this.temFolego(`passos ${quem.id}`, 60, 45)) return; // cada corpo anda 8 vezes por segundo
    if (![x, z, giro, v].every(Number.isFinite) || Math.max(Math.abs(x), Math.abs(z)) > LIMITE_DO_JARDIM || v < 0 || v > 10) return;
    if (muse !== undefined && (!this.existeMuse(muse) || ws !== this.anfitriao())) return;
    const lugar = { x, z, giro, v };
    this.lugares.set(muse ?? quem.id, lugar);
    // O lugar de uma Muse vai para todos os outros navegadores, inclusive o outro aparelho da mesma pessoa.
    this.avisarMundo({ tipo: 'onde', ...(muse ? { muse } : { quem: quem.id }), ...lugar }, (outro, conexao) => (muse ? conexao !== ws : outro.id !== quem.id));
  }

  async entrar(ws, { chave, visita }) {
    const quem = visita && this.env.VISITAS === '1'
      ? { id: `visita-${crypto.randomUUID().slice(0, 8)}`, papel: 'visita' } : await quemE(chave, this.env);
    const lugaresParaEle = quem?.papel === 'visita' ? GENTE_ATE_VISITA : GENTE;
    if (quem && !this.conexoesDe(quem.id).length && this.gente().length >= lugaresParaEle && quem.papel !== 'dono') {
      ws.send(JSON.stringify({ v: 1, tipo: 'cheio' }));
      return ws.close(4429, 'jardim cheio');
    }
    if (!quem || quem.papel === 'muse') {
      ws.send(JSON.stringify({ v: 1, tipo: 'recusado' }));
      return ws.close(4401, 'chave errada');
    }
    ws.serializeAttachment({ ...ws.deserializeAttachment(), ...quem, desde: Date.now() });
    this.reagendar();
    const [pessoa] = this.linhas('SELECT * FROM pessoas WHERE id = ?', quem.id);
    if (quem.papel === 'visita') { /* não entra no diário */ } else if (pessoa) this.sql.exec('UPDATE pessoas SET caiu = NULL WHERE id = ?', quem.id);
    else {
      this.sql.exec('INSERT INTO pessoas (id, entrou) VALUES (?, ?)', quem.id, Date.now());
      this.registrar({ quem: quem.id, papel: quem.papel, tipo: 'entrou' });
    }
    const historico = this.linhas(`SELECT * FROM (SELECT id, hora, quem, para, texto FROM diario
      WHERE tipo = 'dito' AND (? = 'dono' OR quem = ? OR para = ?) ORDER BY id DESC LIMIT ?) ORDER BY id`,
    quem.papel, quem.id, quem.id, HISTORICO);
    const lugares = Object.fromEntries(this.lugares);
    const gente = this.gente().filter((q) => q.id !== quem.id).map(({ id, papel }) => ({ id, papel, ...lugares[id] }));
    const muses = this.situacaoDasMuses();
    for (const id of Object.keys(muses)) if (lugares[id]) muses[id].onde = lugares[id];
    ws.send(JSON.stringify({ v: 1, tipo: 'ola', voce: quem.id, papel: quem.papel, muses, historico, gente }));
    this.avisarMundo({ tipo: 'chegou', quem: quem.id, papel: quem.papel }, (outro) => outro.id !== quem.id);
    this.avisarAnfitriao();
  }

  situacaoDasMuses() {
    return Object.fromEntries(quemTemChave(this.env).muse.map((id) => {
      const { ligada, pensando } = this.muse(id);
      return [id, { ligada: Boolean(ligada), pensando: Boolean(pensando), faltam: this.faltam(id) }];
    }));
  }

  async webSocketClose(ws) { this.desligou(ws); }
  async webSocketError(ws) { this.desligou(ws); }
  desligou(ws) {
    const { id, papel } = ws.deserializeAttachment() ?? {};
    if (!id) return;
    ws.serializeAttachment(null); // já não conta como gente
    this.avisarAnfitriao();
    if (this.conexoesDe(id).length) return;
    this.lugares.delete(id);
    // Cada visita tem um nome novo: sem isto, a lista dos freios cresceria sem parar.
    if (papel === 'visita') for (const freio of ['mundo', 'passos']) this.ritmo.delete(`${freio} ${id}`);
    this.avisarMundo({ tipo: 'foi', quem: id });
    if (papel !== 'visita') this.caiu(id);
  }
  caiu(id) {
    this.sql.exec('UPDATE pessoas SET caiu = ? WHERE id = ? AND caiu IS NULL', Date.now(), id);
    this.reagendar();
  }

  // ---------- tempo passando
  // O navegador manda "ping" a cada 25 s; a resposta é automática e fica com a hora anotada.
  ultimoSinal(ws) {
    return Math.max(ws.deserializeAttachment()?.desde ?? 0, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0);
  }

  // Um despertador só, para a próxima coisa que vence. Hora que já passou toca agora:
  // empurrar para a frente a cada chamada faria o despertador nunca tocar.
  reagendar() {
    const horas = [
      ...this.pessoas().filter((p) => p.caiu).map((p) => p.caiu + this.prazos.queda),
      ...this.ctx.getWebSockets().filter((ws) => ws.deserializeAttachment()?.id).map((ws) => this.ultimoSinal(ws) + this.prazos.mudo),
      ...this.linhas('SELECT id, vista, pensando FROM muses WHERE ligada = 1').flatMap(({ id, vista, pensando }) => [
        (this.esperas.has(id) ? Date.now() : vista) + this.prazos.sumiu, // esperando na porta: está ligada
        ...(pensando ? [pensando + this.prazos.pensando] : []),
      ]),
    ];
    if (horas.length) this.ctx.storage.setAlarm(Math.min(...horas));
  }

  async alarm() {
    const agora = Date.now();
    for (const { id, entrou, caiu } of this.pessoas()) {
      if (!caiu || agora < caiu + this.prazos.queda) continue;
      this.sql.exec('DELETE FROM pessoas WHERE id = ?', id);
      const papel = quemTemChave(this.env).dono.includes(id) ? 'dono' : 'amigo';
      this.registrar({ quem: id, papel, tipo: 'saiu', valor: Math.round((caiu - entrou) / 60000) });
    }
    for (const ws of this.ctx.getWebSockets()) {
      if (!ws.deserializeAttachment()?.id || agora < this.ultimoSinal(ws) + this.prazos.mudo) continue;
      ws.close(4408, 'sem sinal');
      this.desligou(ws);
    }
    for (const { id, vista, pensando } of this.linhas('SELECT * FROM muses WHERE ligada = 1')) {
      const naoRespondeu = pensando > 0 && agora >= pensando + this.prazos.pensando;
      if (!naoRespondeu && (this.esperas.has(id) || agora < vista + this.prazos.sumiu)) continue;
      this.sql.exec('UPDATE muses SET ligada = 0, quieta = ? WHERE id = ?', Number(naoRespondeu), id);
      this.pensar(id, false);
      this.avisarMundo({ tipo: 'presenca', muse: id, ligada: false });
    }
    this.reagendar();
  }

  // Sai do servidor o que é antigo e já está na memória de todas as Muses com chave.
  limparVelhos() {
    const guardados = quemTemChave(this.env).muse.map((id) => this.muse(id).guardado);
    if (guardados.length) this.sql.exec('DELETE FROM diario WHERE id <= ? AND hora < ?', Math.min(...guardados), Date.now() - GUARDAR_POR);
  }

  // Balde de fichas: "cabem" de uma vez, "porSegundo" para encher de novo.
  temFolego(quem, cabem, porSegundo) {
    const agora = Date.now();
    const balde = this.ritmo.get(quem) ?? { fichas: cabem, hora: agora };
    balde.fichas = Math.min(cabem, balde.fichas + ((agora - balde.hora) / 1000) * porSegundo);
    balde.hora = agora;
    this.ritmo.set(quem, balde);
    if (balde.fichas < 1) return false;
    balde.fichas -= 1;
    return true;
  }
}
