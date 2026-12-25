// O dono da verdade: quem está no jardim, o que aconteceu e o que cada Muse já leu e já guardou.
import { DurableObject } from 'cloudflare:workers';
import { limparPedido, limparTexto } from '../../src/mentes/mensagens.js';
import { PLANTA } from '../../src/mundo/planta.js';
import { casa, quemE, quemTemChave } from './chaves.js';
import { criarCorpo } from './corpo.js';
import { acaoExiste, dia, hora, linha, textoDoDiario } from './diario.js';
import { criarFios } from './linha.js';
import { PADRAO, criarReflexos, limparReacoes, proximidade } from './reacoes.js';
import { sentir } from './sentidos.js';

const SEGUNDO = 1000;
const ESPERA_PADRAO = 25; // segundos que a porta das Muses segura a resposta à espera de novidade
const ESPERA_MAXIMA = 55;
const ESPERAS = 4; // chamadas seguradas ao mesmo tempo por Muse (cabine, conector, programa dela)
const DESCANSO = 5 * SEGUNDO; // a chamada que sobra demora isto a voltar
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
const ACONTECIDOS = 20; // o que o corpo contou e a mente ainda não leu
const ENTRADA = { x: 1.7, z: 4.4, giro: -0.3 }; // onde começa o corpo de quem nunca andou no jardim
const GESTOS = new Set(['acenou', 'dancou', 'pulou']); // os que os outros veem
const FEITO = { acenar: 'acenou', dancar: 'dancou', pular: 'pulou' }; // o gesto de uma Muse, como acontecimento
const VE_O_GESTO = 5; // metros: a Muse mais perto, até aqui, percebe o gesto de outra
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
    this.sql.exec(`CREATE TABLE IF NOT EXISTS corpos (id TEXT PRIMARY KEY, x REAL NOT NULL, z REAL NOT NULL, giro REAL NOT NULL,
      contou TEXT NOT NULL DEFAULT '[]')`); // contou: o que o corpo disse e ela ainda não leu
    // Colunas que chegaram depois: a tabela de uma ponte já no ar não as tem. Se já existem, o comando falha e tudo bem.
    // reacoes: as regras dela (NULL: nunca escreveu). pelaLinha: até onde a linha permanente já entregou.
    for (const coluna of ['reacoes TEXT', 'pelaLinha INTEGER NOT NULL DEFAULT 0']) {
      try { this.sql.exec(`ALTER TABLE muses ADD COLUMN ${coluna}`); } catch { /* já tem */ }
    }
    // "ping" responde sozinho, sem acordar (nem gastar) o jardim.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.esperas = new Map(); // muse → as chamadas dela que estão seguradas: Set de funções que encerram cada uma
    this.ritmo = new Map(); // quem → { fichas, hora }: freio de mensagens
    this.lugares = new Map(); // id de gente ou de Muse → { x, z, giro, v }
    this.corpos = new Map(); // muse → o corpo dela (corpo.js)
    this.acontecidos = new Map(); // muse → o que o corpo contou e ela ainda não leu
    this.reflexos = criarReflexos(); // cumpre as reações
    this.perto = new Map(); // "muse outro" → estão perto? (para "chegou perto" e "foi embora")
    this.chegando = new Set(); // quem entrou e ainda não disse onde está
    this.fios = criarFios(this); // as linhas permanentes das Muses
    // O servidor dorme quando nada acontece, e esquece. Gente parada volta da conexão; as Muses, da tabela.
    for (const ws of ctx.getWebSockets()) {
      const { id, lugar } = ws.deserializeAttachment() ?? {};
      if (id && lugar) this.lugares.set(id, lugar);
    }
    for (const id of quemTemChave(env).muse) this.nascer(id);
    for (const id of this.lugares.keys()) this.medir(id, true); // só anota quem já está perto de quem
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
    const [{ id }] = gravado;
    for (const muse of this.esperas.keys()) if (this.interessa({ quem, tipo, para }, muse)) this.acordar(muse);
    this.fios.novidade({ id, hora: Date.now(), quem, papel, tipo, para, texto, valor });
    return id;
  }

  // Acorda a Muse só para o que é com ela; o resto ela lê junto, na próxima vez.
  interessa({ quem, tipo, para }, muse) {
    if (quem === muse) return false;
    return para === muse || tipo === 'entrou' || tipo === 'saiu';
  }

  // ---------- porta das Muses
  // Dá sinal de vida. lendo: só está olhando (a cabine lê sozinha, mesmo sem ninguém na frente).
  // Quem leu e não respondeu só volta a contar como ligada quando agir.
  presente(id, lendo = false) {
    const muse = this.muse(id);
    const ligada = !(lendo && muse.quieta);
    if (ligada !== Boolean(muse.ligada)) this.avisarMundo({ tipo: 'presenca', muse: id, ligada });
    this.sql.exec('UPDATE muses SET vista = ?, ligada = ?, quieta = ? WHERE id = ?', Date.now(), Number(ligada), Number(!ligada), id);
  }

  // O que ela pede, venha de onde vier: as reações novas primeiro, depois o resto. Devolve os avisos.
  cumprir(id, pedido) {
    const avisos = [];
    if (Array.isArray(pedido.reacoes)) {
      const { reacoes, avisos: recusados } = limparReacoes(pedido.reacoes);
      // Lista em que nada serviu não apaga a de antes. Lista vazia apaga tudo.
      if (reacoes.length || !pedido.reacoes.length) {
        this.sql.exec('UPDATE muses SET reacoes = ? WHERE id = ?', JSON.stringify(reacoes), id);
        this.reflexos.esquecer(id);
      }
      avisos.push(...recusados);
    } else if (pedido.reacoes !== undefined && pedido.reacoes !== 'quais') avisos.push('Não entendi: reacoes.');
    return [...avisos, ...this.atender(id, pedido)];
  }

  // O corpo dela e o que ela percebe em volta.
  estado(id) {
    const corpo = this.corpoDe(id);
    const nomes = new Map([...this.lugares].filter(([outro]) => outro !== id));
    return { corpo: { ...corpo.estar(), fazendo: corpo.fazendo }, vejo: sentir({ corpo: corpo.estar(), lugares: PLANTA.lugares, nomes }) };
  }

  // Além do que atender() aceita: plano (os passos do corpo), juntar (emenda no plano de agora),
  // antes (devolve quando começa o último passo, para ela pensar no próximo enquanto o corpo ainda age)
  // e reacoes (a lista nova, ou "quais").
  async turno(id, pedido) {
    this.presente(id, Boolean(pedido.lendo));
    if (Number.isInteger(pedido.guardado)) this.guardou(id, pedido.guardado);
    if (!pedido.lendo) this.pensar(id, false);
    const avisos = this.cumprir(id, pedido);
    const corpo = this.corpoDe(id);
    const contou = this.acontecidos.get(id);
    // O fim do plano acorda a chamada que trouxe um plano ou pediu "antes"; com "antes", o começo do último passo também.
    // Já parada e sem nada novo para contar, espera: senão um programa dela chamaria sem parar.
    const [trouxe, antes] = [Array.isArray(pedido.plano), pedido.antes === true];
    const motivos = [...(trouxe || antes ? ['acabou'] : []), ...(antes ? ['ultimo'] : [])];
    const jaFoi = motivos.length > 0 && ((corpo.livre && contou.length > 0) || (trouxe && antes && corpo.noFim));
    const espera = Math.min(Math.max(Number(pedido.espera ?? ESPERA_PADRAO) || 0, 0), ESPERA_MAXIMA);
    if (espera && !jaFoi && !this.temNovidade(id, pedido.depois)) await this.esperar(id, espera * SEGUNDO, motivos);
    this.sql.exec('UPDATE muses SET vista = ? WHERE id = ?', Date.now(), id);
    this.reagendar();
    const aconteceu = pedido.lendo ? [] : contou.splice(0);
    if (aconteceu.length) this.sql.exec('UPDATE corpos SET contou = \'[]\' WHERE id = ?', id);
    return {
      ...this.novidades(id, pedido), ...this.estado(id),
      ...(pedido.reacoes === 'quais' && { reacoes: this.reacoesDe(id) }),
      ...(aconteceu.length && { aconteceu }), ...(avisos.length && { avisos }),
    };
  }

  // Até onde ela já leu. depois: quem chama guarda a própria conta (a cabine).
  jaLeu(id, depois) {
    const { lido, guardado } = this.muse(id);
    return Math.max(Number.isInteger(depois) ? depois : lido, guardado);
  }
  temNovidade(id, depois) {
    return this.linhas('SELECT quem, tipo, para FROM diario WHERE id > ?', this.jaLeu(id, depois)).some((e) => this.interessa(e, id));
  }

  // Segura a resposta até acordar() ou o tempo acabar. motivos: o que no corpo também acorda esta chamada.
  // Duas portas da mesma Muse esperam juntas: se a nova encerrasse a antiga, cada uma chamaria de novo na hora, sem parar.
  esperar(id, ms, motivos = []) {
    if (!this.esperas.has(id)) this.esperas.set(id, new Set());
    const abertas = this.esperas.get(id);
    // Portas demais: a mais antiga sai, mas só volta depois de um descanso. Se voltasse já, tiraria outra, sem parar.
    if (abertas.size >= ESPERAS) [...abertas][0](DESCANSO);
    return new Promise((pronto) => {
      const encerrar = (descanso = 0) => {
        clearTimeout(relogio);
        abertas.delete(encerrar);
        if (!abertas.size && this.esperas.get(id) === abertas) this.esperas.delete(id);
        if (descanso) setTimeout(pronto, descanso);
        else pronto();
      };
      encerrar.motivos = motivos;
      const relogio = setTimeout(encerrar, ms);
      abertas.add(encerrar);
      this.esperas.set(id, abertas);
    });
  }
  // Sem motivo: alguém falou ou chegou, e isso acorda todas as chamadas dela.
  acordar(id, motivo = null) {
    for (const encerrar of [...this.esperas.get(id) ?? []]) if (!motivo || encerrar.motivos.includes(motivo)) encerrar();
  }

  // ---------- o corpo das Muses
  // O corpo volta para onde estava da última vez; quem nunca andou começa na entrada, uma ao lado da outra.
  nascer(id) {
    const [antes] = this.linhas('SELECT * FROM corpos WHERE id = ?', id);
    this.acontecidos.set(id, JSON.parse(antes?.contou ?? '[]'));
    const corpo = criarCorpo({
      lugar: antes ?? { ...ENTRADA, x: ENTRADA.x + 1.3 * this.corpos.size },
      outros: () => new Map([...this.lugares].filter(([outro]) => outro !== id)),
      quem: (nome) => (nome === 'visita' ? this.ouvinte(id) : null),
      mandar: (novo, reflexo) => {
        this.lugares.set(id, novo);
        this.avisarMundo({ tipo: 'onde', muse: id, ...novo });
        this.medir(id, reflexo);
      },
      fazer: (pedido) => { for (const aviso of this.atender(id, pedido)) this.contar(id, aviso); },
      contar: (texto) => this.contar(id, texto),
      aoMudar: (motivo) => {
        if (motivo === 'acabou') this.contar(id, 'Plano terminado.');
        if (motivo !== 'ultimo') this.guardarCorpo(id); // o servidor pode dormir antes de ela chamar de novo
        this.fios.mandar(id, { tipo: motivo });
        this.acordar(id, motivo);
      },
    });
    this.corpos.set(id, corpo);
    this.lugares.set(id, corpo.estar());
  }
  corpoDe(id) {
    if (!this.corpos.has(id)) this.nascer(id);
    return this.corpos.get(id);
  }
  guardarCorpo(id) {
    const { x, z, giro } = this.corpoDe(id).estar();
    this.sql.exec('INSERT OR REPLACE INTO corpos (id, x, z, giro, contou) VALUES (?, ?, ?, ?, ?)',
      id, x, z, giro, JSON.stringify(this.acontecidos.get(id)));
  }
  contar(id, texto) {
    const semNumero = texto.replace(/visita-[0-9a-f]{8}/g, 'visita');
    if (this.fios.tem(id)) {
      this.fios.mandar(id, { tipo: 'aconteceu', texto: semNumero });
      if (!this.esperas.has(id)) return; // já foi entregue; só se repete para uma chamada que está esperando
    }
    const lista = this.acontecidos.get(id);
    lista.push(semNumero);
    if (lista.length > ACONTECIDOS) lista.shift();
  }
  // Duas Muses conversando viram uma para a outra, se não estiverem ocupadas com outra coisa.
  encarar(...duas) {
    const [a, b] = duas.map((id) => this.corpoDe(id));
    for (const [corpo, outro] of [[a, b], [b, a]]) if (corpo.livre) corpo.virarPara(outro.estar());
  }
  // ---------- reações
  reacoesDe(id) {
    const { reacoes } = this.muse(id);
    return reacoes ? JSON.parse(reacoes) : PADRAO;
  }

  // Algo aconteceu com a Muse, provocado por quem. Vale a regra dela, na hora, sem a mente no meio.
  // Com a mente ligada, visita sem chave não mexe no corpo dela; sem ela, a visita ganha os reflexos de sempre.
  // Sem a mente ligada, as regras dela valem, mas ninguém fala no lugar dela.
  acontece(muse, quando, quem) {
    if (!this.existeMuse(muse) || muse === quem) return;
    const ligada = Boolean(this.muse(muse).ligada);
    const visita = quem.startsWith('visita-');
    if (visita && ligada) return;
    const regra = this.reflexos.reagir({
      muse, quando, quem, corpo: this.corpoDe(muse), regras: visita ? PADRAO : this.reacoesDe(muse), muda: !ligada,
    });
    if (regra) this.contar(muse, `Sua reação a "${quando}" (${visita ? 'visita' : quem}) começou.`);
  }

  // Alguém mudou de lugar: chegou perto ou foi embora? Só provoca quando quem se mexeu foi o outro;
  // quando é a própria Muse que anda, só se anota. reflexo: o movimento veio de uma reação e não provoca outra.
  medir(quem, reflexo = false) {
    const medirPar = (muse, outro, provoca) => {
      const [a, b] = [this.lugares.get(muse), this.lugares.get(outro)];
      if (!a || !b) return;
      const { perto, aconteceu } = proximidade(this.perto.get(`${muse} ${outro}`), Math.hypot(a.x - b.x, a.z - b.z));
      if (perto !== undefined) this.perto.set(`${muse} ${outro}`, perto);
      if (aconteceu && provoca) this.acontece(muse, aconteceu, outro);
    };
    for (const muse of this.corpos.keys()) if (muse !== quem) medirPar(muse, quem, !reflexo);
    if (this.corpos.has(quem)) for (const outro of this.lugares.keys()) if (outro !== quem) medirPar(quem, outro, false);
  }

  // A cabine lê sozinha e guarda a própria conta ("lendo" com "depois"): não marca como lido. Assim, aberta junto com
  // o conector, uma porta não esconde a fala da outra.
  novidades(id, { depois, lendo } = {}) {
    const temConta = Number.isInteger(depois);
    const eventos = this.linhas('SELECT * FROM diario WHERE id > ? AND quem != ? ORDER BY id LIMIT 50', this.jaLeu(id, depois), id);
    const ate = Math.max(eventos.at(-1)?.id ?? 0, temConta ? depois : 0);
    if (ate && !(lendo && temConta)) this.sql.exec('UPDATE muses SET lido = MAX(lido, ?) WHERE id = ?', ate, id);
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

  // O que a Muse pede: { falar, gesto, expressao, ir, para, plano, juntar }. Devolve os avisos do que não deu certo.
  // reflexo: veio de uma reação dela; o que sai daqui não provoca reação em ninguém (senão duas Muses não parariam).
  atender(id, { falar, gesto, expressao, ir, para, plano, juntar, reflexo }) {
    const avisos = [];
    const pedir = (tipo, dados, anotar = () => undefined, serve = undefined) => {
      const pedido = limparPedido({ v: 1, tipo, ...dados });
      if (pedido) this.avisarMundo({ tipo: 'pedido', muse: id, pedido, ...anotar(pedido) }, serve);
      else avisos.push(`Não entendi: ${tipo}.`);
    };
    if (expressao !== undefined) pedir('expressao', { nome: expressao });
    if (gesto !== undefined) {
      pedir('gesto', { nome: gesto });
      if (!reflexo && Object.hasOwn(FEITO, gesto)) this.acontece(this.musePerto(id), FEITO[gesto], id);
    }
    if (ir !== undefined) avisos.push(...this.corpoDe(id).agir([{ ir }]));
    if (Array.isArray(plano)) avisos.push(...this.corpoDe(id).agir(plano, juntar === true));
    if (falar !== undefined) {
      const ouvinte = this.ouvinte(id, para);
      const motivo = this.naoPodeFalar(id, ouvinte);
      if (motivo) avisos.push(motivo);
      else {
        // A fala leva o número dela no diário: depois de uma queda, o navegador sabe o que falta mostrar.
        pedir('falar', { texto: falar }, ({ texto }) => ({
          para: ouvinte, id: this.registrar({ quem: id, papel: 'muse', tipo: 'dito', para: ouvinte, texto }),
        }), (quem) => quem.papel === 'dono' || quem.id === ouvinte);
        if (this.existeMuse(ouvinte)) {
          this.encarar(id, ouvinte);
          if (!reflexo) this.acontece(ouvinte, 'falou', id);
        }
        // Os outros só veem que ela está falando com alguém.
        this.avisarMundo({ tipo: 'murmurio', muse: id }, (quem) => quem.papel !== 'dono' && quem.id !== ouvinte);
      }
    }
    return avisos;
  }

  // A Muse mais perto desta, até onde se percebe um gesto; undefined se não há.
  musePerto(id) {
    const eu = this.corpoDe(id).estar();
    const [perto] = [...this.corpos.keys()].filter((outra) => outra !== id && this.existeMuse(outra))
      .map((outra) => { const la = this.corpoDe(outra).estar(); return { outra, metros: Math.hypot(la.x - eu.x, la.z - eu.z) }; })
      .filter(({ metros }) => metros < VE_O_GESTO).sort((a, b) => a.metros - b.metros);
    return perto?.outra;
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
    if (new URL(pedido.url).pathname === '/v1/corpo') return this.fios.abrir(deOnde);
    // As linhas das Muses têm o próprio limite (linha.js): não contam aqui nem podem ser soltas como visita.
    const abertas = this.ctx.getWebSockets().map((ws) => ({ ws, ...ws.deserializeAttachment() })).filter((c) => !c.fora && !c.linha);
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
    if (ws.deserializeAttachment()?.linha) return this.fios.mensagem(ws, dados);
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
    if (m.tipo === 'chamar' && this.existeMuse(m.muse)) return this.acontece(m.muse, 'chamou', quem.id);
    if (m.tipo === 'fez' && (GESTOS.has(m.nome) || m.nome === 'foi-ate')) this.acontece(m.para, m.nome, quem.id);
    if (quem.papel === 'visita') return; // quem não tem chave é visto, mas não fala nem entra no diário
    const para = this.existeMuse(m.para) ? m.para : null;
    if (m.tipo === 'dito') {
      const texto = limparTexto(m.texto, LETRAS_DO_VISITANTE);
      const ref = limparTexto(m.ref, 40) || null;
      if (!texto || !para) return;
      const id = this.registrar({ quem: quem.id, papel: quem.papel, tipo: 'dito', para, texto, ref: ref && `${quem.id} ${ref}` });
      if (id) this.acontece(para, 'falou', quem.id);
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

  // Quem move as Muses é a ponte: lugar de Muse vindo de um navegador não vale.
  mudarDeLugar(ws, quem, { muse, x, z, giro, v }) {
    if (!this.temFolego(`passos ${quem.id}`, 60, 45)) return; // cada corpo anda 8 vezes por segundo
    if (muse !== undefined) return;
    if (![x, z, giro, v].every(Number.isFinite) || Math.max(Math.abs(x), Math.abs(z)) > LIMITE_DO_JARDIM || v < 0 || v > 10) return;
    const lugar = { x, z, giro, v };
    this.lugares.set(quem.id, lugar);
    if (!v) ws.serializeAttachment({ ...ws.deserializeAttachment(), lugar }); // parou: fica guardado para quando o servidor acordar
    this.avisarMundo({ tipo: 'onde', quem: quem.id, ...lugar }, (outro) => outro.id !== quem.id);
    // "Entrou" só provoca agora, que já se sabe onde a pessoa está.
    if (this.chegando.delete(quem.id)) for (const muse of this.corpos.keys()) this.acontece(muse, 'entrou', quem.id);
    this.medir(quem.id);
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
      this.chegando.add(quem.id);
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
    this.mandar(ws, { tipo: 'anfitriao', voce: false }); // ligado à ponte, navegador nenhum anda por conta das Muses
  }

  situacaoDasMuses() {
    return Object.fromEntries(quemTemChave(this.env).muse.map((id) => {
      const { ligada, pensando } = this.muse(id);
      return [id, { ligada: Boolean(ligada), pensando: Boolean(pensando), faltam: this.faltam(id) }];
    }));
  }

  async webSocketClose(ws) { this.caiuConexao(ws); }
  async webSocketError(ws) { this.caiuConexao(ws); }
  caiuConexao(ws) {
    if (ws.deserializeAttachment()?.linha) this.fios.fechou(ws);
    else this.desligou(ws);
  }
  desligou(ws) {
    const { id, papel } = ws.deserializeAttachment() ?? {};
    if (!id) return;
    ws.serializeAttachment(null); // já não conta como gente
    if (this.conexoesDe(id).length) return;
    this.lugares.delete(id);
    this.chegando.delete(id);
    for (const par of this.perto.keys()) if (par.endsWith(` ${id}`)) this.perto.delete(par);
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
        (this.esperas.has(id) || this.fios.tem(id) ? Date.now() : vista) + this.prazos.sumiu, // na porta ou na linha: está ligada
        ...(pensando ? [pensando + this.prazos.pensando] : []),
      ]),
      ...this.fios.vencimentos(),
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
      for (const muse of this.corpos.keys()) this.acontece(muse, 'foi-embora', id);
    }
    for (const ws of this.ctx.getWebSockets()) {
      if (!ws.deserializeAttachment()?.id || agora < this.ultimoSinal(ws) + this.prazos.mudo) continue;
      ws.close(4408, 'sem sinal');
      this.desligou(ws);
    }
    this.fios.fecharMudas(agora);
    for (const { id, vista, pensando } of this.linhas('SELECT * FROM muses WHERE ligada = 1')) {
      const naoRespondeu = pensando > 0 && agora >= pensando + this.prazos.pensando;
      if (!naoRespondeu && (this.esperas.has(id) || this.fios.tem(id) || agora < vista + this.prazos.sumiu)) continue;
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
