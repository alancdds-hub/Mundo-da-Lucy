// O corpo que vive na ponte, sem rede e com o relógio na mão do teste: anda, desvia, segue, foge e obedece ao plano.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { criarCorpo, limparPlano } from '../servidor/src/corpo.js';
import { PLANTA } from '../src/mundo/planta.js';

function criar({ lugar = { x: 1.7, z: 4.4, giro: 0 }, gente = {} } = {}) {
  const feito = { lugares: [], pedidos: [], contou: [], mudou: [] };
  const outros = new Map(Object.entries(gente));
  const corpo = criarCorpo({
    lugar,
    outros: () => outros,
    quem: (nome) => (nome === 'visita' ? 'alan' : null),
    mandar: (l) => feito.lugares.push(l),
    fazer: (p) => feito.pedidos.push(p),
    contar: (t) => feito.contou.push(t),
    aoMudar: (m) => feito.mudou.push(m),
  });
  return { corpo, outros, ...feito };
}
const passar = (segundos, aCadaTique = () => {}) => { for (let t = 0; t < segundos * 8; t++) { mock.timers.tick(125); aCadaTique(t / 8); } };
const dentro = ({ x, z }) => PLANTA.colisores.some((c) => (c.raio !== undefined
  ? Math.hypot(x - c.x, z - c.z) < c.raio + 0.39
  : Math.hypot(Math.max(Math.abs(x - c.x) - c.largura / 2, 0), Math.max(Math.abs(z - c.z) - c.fundo / 2, 0)) < 0.39));

test.beforeEach(() => mock.timers.enable({ apis: ['setInterval', 'Date'] }));
test.afterEach(() => mock.timers.reset());

test('sai andando na mesma hora, vai a todos os lugares e não entra em nada', () => {
  const { corpo, lugares, contou } = criar();
  const nomes = Object.keys(PLANTA.lugares);
  corpo.agir([...nomes, ...nomes.toReversed()].map((ir) => ({ ir, ritmo: 'correndo' })));
  assert.ok(lugares[0].v > 0, 'o primeiro passo esperou o tique seguinte');
  passar(60);
  assert.equal(contou.filter((t) => t.startsWith('Você chegou')).length, nomes.length * 2, contou.join('\n'));
  assert.deepEqual(lugares.filter(dentro), []);
  assert.equal(corpo.livre, true);
  assert.equal(corpo.estar().v, 0);
});

test('segue quem anda e para ao lado; fugindo, abre distância', () => {
  const { corpo, outros, contou, lugares } = criar({ gente: { alan: { x: 6, z: 6, v: 0 } } });
  const alan = outros.get('alan');
  const longe = () => Math.hypot(alan.x - corpo.estar().x, alan.z - corpo.estar().z);
  corpo.agir([{ seguir: 'visita', por: 20 }]); // "visita" é quem está com ela
  passar(15, (t) => { const a = 0.7 + t * 0.45; alan.x = Math.sin(a) * 5; alan.z = Math.cos(a) * 5; alan.v = 2.25; });
  assert.deepEqual(contou, ['Você alcançou: visita.']);
  assert.ok(longe() < 2.2, `terminou a ${longe()} m`);
  corpo.agir([{ fugir: 'alan', por: 5 }]);
  passar(6);
  assert.ok(longe() > 6, `fugiu só ${longe()} m`);
  assert.deepEqual(lugares.filter(dentro), []);
});

test('encostada em alguém, acha por onde sair', () => {
  const { corpo, contou } = criar({ gente: { alan: { x: 1.7, z: 3.72, v: 0 } } });
  corpo.agir([{ ir: 'casa' }]);
  passar(15);
  assert.deepEqual(contou, ['Você chegou: casa.']);
});

test('fala andando; duas falas seguidas não se cobrem; avisa o último passo e o fim', () => {
  const { corpo, pedidos, mudou } = criar();
  corpo.agir([{ falar: 'Vou ali!' }, { ir: 'patio' }, { falar: 'Um.' }, { falar: 'Dois.' }, { gesto: 'pular' }]);
  assert.deepEqual(pedidos.map((p) => p.falar), ['Vou ali!']);
  assert.equal(corpo.fazendo, 'ir patio');
  passar(1.5);
  assert.deepEqual(pedidos.map((p) => p.falar), ['Vou ali!', 'Um.']);
  assert.deepEqual(mudou, []);
  passar(2.2);
  assert.deepEqual(pedidos.map((p) => p.falar ?? p.gesto), ['Vou ali!', 'Um.', 'Dois.', 'pular']);
  assert.deepEqual(mudou, ['ultimo']);
  passar(1);
  assert.deepEqual(mudou, ['ultimo', 'acabou']);
});

test('trocar corta, emendar espera a vez, plano vazio para', () => {
  const { corpo } = criar();
  corpo.agir([{ ir: 'flores' }]);
  passar(0.5);
  corpo.agir([{ esperar: 1 }], true);
  assert.equal(corpo.fazendo, 'ir flores');
  corpo.agir([{ ir: 'casa' }]);
  assert.equal(corpo.fazendo, 'ir casa');
  assert.deepEqual(corpo.agir([{ voar: 1 }]), ['Passo 1 do plano não entendido; pulei.']);
  assert.equal(corpo.fazendo, 'ir casa'); // plano que não serve para nada não derruba o de agora
  corpo.agir([]);
  assert.deepEqual([corpo.livre, corpo.fazendo, corpo.estar().v], [true, null, 0]);
});

test('quem nasce dentro de um obstáculo novo sai dele; lugar desconhecido só avisa', () => {
  const { corpo, contou } = criar({ lugar: { x: 0.2, z: 0.1, giro: 0 } });
  assert.ok(!dentro(corpo.estar()));
  corpo.agir([{ ir: 'lua' }, { olhar: 'constructor' }, { seguir: 'ninguem' }]);
  assert.deepEqual(contou, ['Não sei onde fica: lua.', 'Não sei onde fica: constructor.', 'Não vi aqui: ninguem.']);
  assert.equal(corpo.livre, true);
});

test('volante: anda e vira, respeita a velocidade e os obstáculos, para sozinho em 0,7 s', () => {
  const { corpo, lugares, mudou } = criar({ lugar: { x: 5, z: 5, giro: 0 } });
  corpo.agir([{ esperar: 9 }]);
  corpo.guiar({ frente: 99, lado: 0, giro: 0 });
  assert.deepEqual([corpo.fazendo, corpo.livre], ['volante', false]);
  passar(0.5);
  assert.equal(corpo.estar().v, 3.2);
  assert.ok(Math.abs(corpo.estar().z - 6.6) < 0.05 && Math.abs(corpo.estar().x - 5) < 0.05, JSON.stringify(corpo.estar()));
  passar(1);
  assert.deepEqual([corpo.fazendo, corpo.livre, corpo.estar().v], [null, true, 0]);
  assert.equal(mudou.at(-1), 'parou');
  // Para a esquerda dela (olhando para +z) é +x; o giro positivo também vira para lá.
  const antes = corpo.estar();
  corpo.guiar({ lado: 1 });
  passar(0.5);
  assert.ok(corpo.estar().x > antes.x + 0.4);
  corpo.guiar({ giro: 1 });
  passar(0.5);
  assert.ok(corpo.estar().giro > 0.4 && corpo.estar().giro < 0.6);
  // Empurrando contra a fonte por muito tempo, não entra.
  for (let i = 0; i < 200; i++) {
    const { x, z } = corpo.estar();
    corpo.guiar({ frente: 3.2, giro: 0 });
    if (i === 0) corpo.agir([{ virar: (Math.atan2(-x, -z) - corpo.estar().giro) * 180 / Math.PI }]);
    passar(0.125);
  }
  corpo.guiar({ frente: 'muito', lado: null });
  passar(1);
  assert.deepEqual(lugares.filter(dentro), []);
});

test('passo de reação avisa que o movimento é reflexo', () => {
  const vistos = [];
  const corpo = criarCorpo({
    lugar: { x: 5, z: 5, giro: 0 }, outros: () => new Map(), quem: () => null,
    mandar: (_, reflexo) => vistos.push(reflexo), fazer: () => {}, contar: () => {}, aoMudar: () => {},
  });
  corpo.agir([{ ir: 'patio' }], false, true);
  passar(0.5);
  assert.ok(vistos.length && vistos.every(Boolean));
  vistos.length = 0;
  corpo.agir([{ ir: 'flores' }]);
  passar(0.5);
  assert.ok(vistos.length && !vistos.some(Boolean));
});

test('limparPlano: um verbo por passo, números no limite, no máximo 20', () => {
  const { passos, avisos } = limparPlano([
    { ir: { x: 2, z: 3, y: 9 }, ritmo: 'voando' }, { ir: ' Pátio ' }, { seguir: 'alan', por: 9999 }, { virar: 'muito' }, { gesto: 'toString' },
    { falar: 'a'.repeat(3000) }, 'pular', { esperar: -5 },
  ]);
  assert.deepEqual(passos[0], { ir: { x: 2, z: 3 }, ritmo: 'passeando' });
  assert.equal(passos[1].ir, 'patio');
  assert.equal(passos[2].por, 60);
  assert.equal(passos[3].falar.length, 1000);
  assert.deepEqual(passos[4], { esperar: 0 });
  assert.deepEqual(avisos, [4, 5, 7].map((n) => `Passo ${n} do plano não entendido; pulei.`));
  assert.equal(limparPlano(Array(50).fill({ virar: 1 })).passos.length, 20);
});
