# Contratos de obra

Vale para todo código a partir da P2.1. Cada ficha em [docs/obra/](obra/) diz **o que** construir; este arquivo diz **como as peças se encaixam**. Se uma ficha e este arquivo discordarem, vale este, e a dúvida vai para "Perguntas para o Opus" em [REVISAO-OPUS.md](REVISAO-OPUS.md).

Um número de parte entre parênteses — (P3.9) — quer dizer: **nasce nessa parte**. Antes dela, não existe.

## 1. Convenções
- JavaScript puro, módulos ES, **sem build**. Nomes e comentários em português. Sem classes: cada arquivo exporta `criarAlgo(...)`, que devolve um objeto com funções. Exceção: `servidor/src/jardim.js`, porque a Cloudflare exige uma classe.
- Metros, segundos e radianos. Y para cima. **Todo personagem tem os pés em `y = 0` e a frente virada para `+z`.** Para virar alguém para a direção `(dx, dz)`: `rotation.y = Math.atan2(dx, dz)`.
- `atualizar(dt)`: `dt` em segundos, já limitado a 0,25 em `main.js`. Movimento sempre multiplicado por `dt`. Suavização só com `suavizar()` de `src/comum/numeros.js` (igual em 30 e em 120 quadros).
- Dentro de `atualizar`, não criar `Vector3`, listas ou objetos: criar uma vez fora e reaproveitar.
- Arquivo com mais de 200 linhas é sinal para dividir. Comentário explica o porquê, não o quê.
- Variável global, só `window.__mundo`, e só com `?teste` no endereço.

## 2. Mapa das peças
```text
src/main.js                     monta tudo e roda o laço (sem regra de jogo aqui)
src/carregou.js                 avisa quando um arquivo da página não chegou (P3.13)
src/config.js                   números que o Alan pode querer mudar; endereço da ponte (P3.11)
src/ligacao-conversa.js         quem está perto; liga o painel de conversa aos Muses
src/ligacao-passeio.js          "Vem cá" e "Ir até ela"
src/ligacao-gestos.js           botões e teclas 1, 2 e 3
src/ligacao-ponte.js            a chave de quem visita, o botão do alto, quem está ligada (P3.11)
src/ligacao-lembrancas.js       o que a pessoa faz vira lembrança (P3.12)
src/ligacao-escolha.js          tocar numa Muse escolhe com quem se fala (P4.1)
src/ligacao-gente.js            quem mais está no jardim (P5.3)
src/ligacao-ferramentas.js      a fileira do alto: noite, foto, som, roupa (P6.3 em diante)
src/ligacao-coracoes.js         corações do dia (P6.5)
src/comum/*.js                  contas e formas que servem a todos
src/mundo/*.js                  cenário; montado por cenario.js (P6.1)
src/jogador/*.js                entrada, visitante, câmera, colisão, os outros visitantes (P5.3)
src/personagens/*.js            corpos, fichas, muse, caminho, passeio
src/mentes/mensagens.js         formato e limpeza das mensagens (o servidor usa o mesmo arquivo)
src/mentes/falas.js             mente de falas fixas (só enquanto não há ponte)
src/mentes/ponte.js             a ligação com as Muses de verdade (P3.11)
src/interface/*.js              conversa, balão, botões, janela da ligação… (HTML por cima do canvas)
muses/lista.json                quem está no jardim
muses/<id>/                     ficha.json, falas.json, modelo
servidor/                       a ponte (P3.9). Vai para a Cloudflare, não para o site
vendor/                         Three.js e three-vrm, copiados por testes/vendor.mjs (P3.13)
imagens/                        ícones e prévia do link, feitos por testes/imagens.mjs (P6.8)
testes/                         não faz parte do site
```

**Quem pode importar quem:** `comum` não importa ninguém. `mundo`, `jogador`, `personagens`, `mentes` e `interface` **não se importam entre si**; todos podem usar `comum` e `config`. Quem liga uns aos outros é o `main.js` e os `ligacao-*.js`. Exceção: dentro da própria pasta pode, e `muse.js` usa `mentes/`. `mentes/` nunca importa `three`. `servidor/` usa, de fora da pasta dele, só peças sem `three`: `src/mentes/mensagens.js`, `src/comum/`, `src/jogador/colisao.js`, `src/personagens/caminho.js` e `src/mundo/planta.js`.

**Nada só para uma Muse.** Se aparecer `if (id === 'lucy')`, "Lucy" ou "Aiko" escrito em `src/`, está errado: é dado de ficha.

## 3. Contratos
Assinaturas fixas. Pode acrescentar; não pode mudar nome nem sentido sem atualizar aqui, no mesmo commit.

### Objeto do cenário
```js
criarCasa(cena, x, z) → {
  grupo,                 // THREE.Group
  colisores: [...],      // opcional: { x, z, raio } ou { x, z, largura, fundo }, em coordenadas do mundo
  tapaVisao: [...],      // opcional: grupos que a câmera não pode atravessar (poucas malhas)
  limite,                // opcional: até onde se anda, do centro (vem da cerca)
  lugares: { casa: { x, z } },  // opcional (P3.11): pontos com nome, para "ir" e para as lembranças
  noite(quanto),         // opcional (P6.3): 0 = dia, 1 = noite; cada um cuida da própria parte
  temPiso(x, z),         // opcional (P6.6): aqui o passo soa em pedra?
  atualizar(dt),         // opcional
}
```
O tamanho do colisor sai das constantes do próprio arquivo, nunca de um número repetido em `main.js`. A partir da P6.1, `montarCenario(cena)` de `src/mundo/cenario.js` cria todos e junta tudo isso.

### Colisão
```js
criarColisao({ limite, colisores }) → {
  mover(p, dx, dz, { raio = 0.35, ignorar = null } = {}),  // muda p.x e p.z, deslizando
  adicionar(colisor) → colisor,   // guarda a referência: mudar colisor.x move o obstáculo
  remover(colisor),
  colisores,                      // lista viva
  limite,
}
```
Quem anda tem o próprio colisor e passa `ignorar: meuColisor`.

### Entrada
```js
criarEntrada(tela) → {
  ler() → { lado, frente, giroX, giroY, zoom, tocou, toque },  // lado e frente de -1 a 1; giros em radianos desde a última leitura
                                                  // tocou: tecla de andar ou joystick, mesmo sem arrastar
                                                  // toque (P4.1): { x, y } de um toque rápido na tela, ou null
  ativar(sim),                                    // false: solta tudo e ignora (conversa aberta)
}
```

### Visitante e câmera
```js
criarVisitante({ corpo, colisao, x, z }) → {
  posicao, colisor, corpo, atualizar(dt, lado, frente, giroDaCamera), seguir(pontos, olharNoFim), parar(),
  andandoSozinho,        // (P3.8) está no "Ir até ela"
  velocidade,            // (P5.3) m/s agora
  pisou(),               // (P6.6) o pé tocou o chão desde a última pergunta?
}
criarCamera(camera, { distancia, inclinacao, limite }) → {
  olhar, girar(x, y), aproximar(metros), atualizar(dt, posicao, tapaVisao), mostraCorpo, primeiraPessoa,
  conversar(posicaoDoOutro | null, posicao, tapaVisao),  // (P3.8) entra e sai do enquadramento de conversa
  cobrir(direita, baixo),                                // (P3.8) pixels que o painel tapa, para centrar no que sobra
  acompanhar(rumo, dt),                                  // (P3.8) vira aos poucos para as costas de quem anda sozinho
}
```

### Corpo
`criarBoneco(aparencia)` e `await criarCorpoVrm({ url, altura, progresso })` devolvem **o mesmo formato**:
```js
{
  raiz,                    // THREE.Group: pés em y = 0, frente +z; a sombra redonda vem junto (nos dois, desde a P3.8)
  altura,                  // metros
  apoios: { cabeca, cintura },   // onde os acessórios encaixam
  andar(velocidade),       // m/s; 0 = parado
  olharPara(ponto),        // Vector3 do mundo, ou null
  falar(ativo),            // mexe a boca
  gesto(nome),             // 'acenar' | 'dancar' | 'pular'; nome desconhecido: ignora
  expressao(nome),         // 'neutra' | 'feliz' | 'triste' | 'surpresa' | 'pensando' | 'brava'
  assentar(),              // chamar depois de mudar de lugar de uma vez
  atualizar(dt),
  descartar(),
}
```
Quem usa o corpo não sabe qual dos dois é.

### Ficha
`muses/<id>/ficha.json`. Só dados.
```json
{
  "versao": 1,
  "id": "lucy",
  "nome": "Lucy",
  "artigo": "a",
  "altura": 1.5,
  "entrada": { "x": 2.5, "z": 2, "giro": 0.3 },
  "modelo": null,
  "boneco": { "pele": "#ffdcc4", "cabelo": "#f6cf57", "roupa": "#f7c948", "detalhe": "#fdfaf4", "sapato": "#b5453c", "olhos": "#6b3d12", "saia": true },
  "acessorios": [
    { "tipo": "laco", "apoio": "cabeca", "cor": "#d93a3a", "posicao": [0.78, 0.85, 0.1], "giro": [0, 0, -0.5], "escala": 1 }
  ],
  "ajusteDoModelo": { "raioCabeca": 0.115, "centroCabeca": [0, 0.07, 0.01] },
  "roupas": [{ "nome": "amarelo", "boneco": {} }],
  "mente": { "tipo": "ligada", "reserva": "falas" }
}
```
- `modelo`: `null` usa o boneco; `"lucy.vrm"` carrega o arquivo da mesma pasta.
- `artigo` (P4.1): `"a"` ou `"o"`, para os textos ("Conversar com **a** Lucy"). Sem ele: `"a"`.
- `mente.tipo`: `"falas"` usa `falas.json`; `"ligada"` (P3.11) espera a Muse de verdade pela ponte. `"reserva": "falas"` só vale enquanto `PONTE` em `config.js` for `null`: com a ponte no ar, **ninguém fala no lugar dela**.
- `roupas` (P6.6): cores do boneco que mudam em cada roupa. Só no boneco; o modelo `.vrm` tem a roupa dele.
- Acessório da cabeça: medidas para uma cabeça de **raio 1**; `corpo.js` multiplica pelo raio real. Os da cintura são em metros.
- `entrada`: a pelo menos 1,2 m das outras Muses. Nome não se repete. (Há teste para os dois desde a P4.1.)

### Muse
```js
await criarMuse({ ficha, pasta, colisao, aoFalar, aoPensar, ponte, falasFixas, lugares }) → {
  id, nome, artigo, corpo, posicao, colisor, estado,   // estado: 'parado' | 'andando'
  temMente,              // dá para conversar com ela aqui?
  ligada,                // (P3.11) a mente está do outro lado agora? Falas fixas: sempre
  executar(pedido, para),  // mensagem da mente, já limpa; para: id da outra Muse, se a fala é entre elas (P4.1)
  avisar(mensagem),        // mensagem do mundo para a mente
  irPara(ponto) → bool, irPertoDe(alvo) → bool, parar(), virarPara(ponto),
  mostrarPlaca(sim, distancia), mostrarSono(sim),   // 💤 ao lado do nome: o corpo está aqui, a mente não
  velocidade, seguirDeLonge(onde | null),           // (P5.3) quem anda é outro navegador; null devolve o comando a este
  roupas, vestirRoupa(numero),                      // (P6.6)
  atualizar(dt, visitante),
}
```
`aoFalar(muse, texto, segundos, para)`: `segundos` é o tempo de boca mexendo. `aoPensar(muse, ativo)`.

`corpo` muda quando o modelo termina de baixar ou quando ela troca de roupa: ler sempre de `muse.corpo`, sem guardar. `posicao` é do Muse (o corpo copia).

### Balão
```js
criarBaloes() → {
  mostrar(id, texto, segundos),   // segundos = 0 fecha
  atualizar(camera, muses, dt),   // depois de desenhar o quadro
}
```
Desde a P3.11, a fala de quem está fora da tela aparece no alto, com o nome. Desde a P4.1, os balões não se cobrem.

### Mensagens (versão 1)
Objetos simples, em JSON quando passam pela ponte.

| Sentido | Mensagens |
|---|---|
| Mente → mundo (pedido) | `falar {texto}` · `pensando {ativo}` · `gesto {nome}` · `expressao {nome}` · `ir {x, z}` ou `ir {lugar}` (P3.9) · `parar` |
| Mundo → mente (aviso) | `perto {quem}` · `longe {quem}` · `dito {quem, texto}` · `entrou {quem}` · `saiu {quem}` · `chegou` |

Todas têm `v: 1` e `tipo`. Todo pedido passa por `limparPedido()`, **na ponte e de novo no navegador**; o que não reconhecer é ignorado, sem erro. A mente **pede**, o mundo **decide**. Fala: até 1000 letras (o balão mostra o começo; o painel, tudo). Lugares com nome: `visita`, `fonte`, `casa`, `arvore`, `flores` e `patio` (P6.1).

### Mente
```js
criarMente…(dados, enviar) → {
  receber(mensagem), descartar(),
  conversa,   // opcional: false = faz gestos e anda, mas não dá para conversar daqui (visita sem chave)
  ligada,     // opcional: false = a Muse não está do outro lado agora
}
```

## 4. Orçamento de desempenho
Por quadro, no celular (o teste automático confere os dois primeiros):

| Medida | Limite | Hoje (P5.5) | Previsto na P3.8 | Previsto no fim (P6.8) |
|---|---|---|---|---|
| Chamadas de desenho | 150 | 77 a 86 | 95 a 104 | 88 a 103, com tudo no jardim |
| Triângulos | 200 mil | 59 a 63 mil | 59 a 63 mil | 68 a 74 mil |
| Duas Muses no jardim | 150 desenhos | — | — | 92 depois da P5.1 |
| Modelo de um Muse | 40 mil triângulos, 8 materiais, 15 MB | modelo de teste: 39 mil, 10,8 MB | | |
| Baixar antes de aparecer o jardim | 400 KB, sem contar modelos | cerca de 230 KB comprimidos | | |
| Celular do Alan | 30 fps ou mais | falta medir | | |

Muses no jardim (P5.2, boneco com um laço, todas na tela, sem placa de vídeo): 1 = 86 desenhos, 2 = 100, 3 = 114, 4 = 128 (84,6 mil triângulos). São 14 desenhos e 7 mil triângulos por Muse a mais: cabem 5; a sexta passa de 150.

As previsões vêm do protótipo do Opus (sem placa de vídeo: contam desenhos, não quadros por segundo). Repetiu mais de 5 vezes: `InstancedMesh`. Material e geometria iguais: criar uma vez e reaproveitar.

## 5. Segurança
**No navegador**
- Texto de Muse ou visitante entra na página **só** com `textContent`. Nunca `innerHTML`.
- Nenhuma chave, token ou senha em arquivo do repositório. A chave do Alan vive no aparelho dele (`localStorage`), chega pelo link depois do `#` (essa parte não vai para servidor nenhum) e sai da barra de endereço na hora.
- Desde a P3.13 a página só roda código deste repositório (`Content-Security-Policy` no `index.html`): sem isso, uma biblioteca trocada no caminho leria a chave.
- `?ponte=` no endereço só vale em `localhost`. Num link público, mandaria a chave para um estranho.
- Nada que um Muse diga vira código, endereço aberto ou arquivo carregado.

**Na ponte**
- As chaves ficam só no painel da Cloudflare, uma por pessoa ou Muse. Tirar alguém é apagar a chave dela.
- **Texto de quem não tem chave nunca chega a uma Muse.** Ela tem acesso às contas do Alan: um estranho poderia tentar convencê-la a usá-las.
- No jardim só existe conversa. Pedido de mexer em conta, senha, arquivo, compra ou mensagem: a Muse responde "isso me pede no aplicativo".
- Mensagem com tamanho máximo, limite por minuto, no máximo 6 falas seguidas entre Muses e pausa de 2 minutos.
- Conexões (P5.5): 20 no total; sem chave, 4 por casa (no IPv6, os primeiros 64 bits). Cheio de gente que ainda não se apresentou, sai a mais antiga. Visita nunca ocupa o 4º lugar do jardim: ele é de um amigo. O endereço de quem visita não vai para o diário nem para registro.
- Cada ataque da ficha [P5.5](obra/P5.5.md) tem teste em `testes/ponte.mjs` ou `testes/ligada.mjs`.
- Botão de desligar: variável `DESLIGADA` = `1` no painel.

## 6. Visual
Paleta: amarelo do vestido `#ffd23f`, vermelho dos laços `#d93a3a`, rosa `#ff5c8d` e `#ffb3cf`, texto `#234`, branco `#fff`. Botões como na [referência](../referencias/jardim-referencia.jpg): brancos, bem arredondados, borda rosa de 3 px, no mínimo 44 px de altura, `env(safe-area-inset-*)` nas bordas da tela. Alvos (imagens do protótipo do Opus): [personagens](../referencias/alvo-etapa-2.jpg), [conversa ligada](../referencias/alvo-etapa-3b.jpg), [jardim pronto](../referencias/alvo-etapa-6.jpg).

## 7. Como testar
```bash
cd testes && npm i && npm run teste     # Node 22 ou mais novo
```
Abre a página de verdade em três tamanhos de tela, falha se houver erro no console ou se passar do orçamento, e deixa imagens em `testes/saida/`. **Olhar as imagens** antes de escrever "testado". Os quadros por segundo desse teste não valem: ele roda sem placa de vídeo.

Os outros são chamados em `testes/`, quando a ficha pedir. Os que usam a ponte precisam antes de `cd servidor && npm i`, e não precisam de conta nenhuma: tudo roda neste computador.

| Comando | O que prova | Desde |
|---|---|---|
| `node ponte.mjs` | a ponte inteira: chaves, conversa, diário, quedas, freios, porta MCP | P3.9 |
| `node ligada.mjs` | jardim num navegador, cabine da Muse em outro, ponte no meio | P3.11 |
| `node duas.mjs` | duas Muses no mesmo jardim | P4.1 |
| `node gente.mjs` | o Alan e uma visita ao mesmo tempo | P5.3 |
| `node corpo.mjs` | o corpo que vive na ponte, visto na página; a planta bate com o cenário | P7.1 |
| `node vrm.mjs`, `node troca.mjs` | corpo `.vrm`; precisam do modelo de exemplo ([P2.8](obra/P2.8.md), passo 3) | P2.8, P2.9 |

Depois de gravar, o site leva alguns minutos para atualizar e o navegador pode guardar a versão velha por uns 10 minutos: por isso a caixa do `?fps` mostra a versão.

## 8. Peças prontas
**Blocos nas fichas (Etapas 2 e 3A).** A primeira linha tem o caminho de um arquivo. Para copiar sem redigitar, na raiz do repositório:
```bash
peca() { mkdir -p "$(dirname "$2")"; awk -v a="$2" '/^```/ { if (f) exit; if ($2 == a) { f = 1; next } } f' "$1" > "$2"; }
peca docs/obra/P2.1.md testes/fumaca.mjs
```

**Peças em `.patch` (da P3.8 em diante).** O código da parte já vem escrito e testado em `docs/obra/pecas/`. Na raiz do repositório:
```bash
git apply --check docs/obra/pecas/P3.8.patch && git apply docs/obra/pecas/P3.8.patch && git rm -q docs/obra/pecas/P3.8.patch
```
- **Sem mensagem nenhuma: entrou.** Ler o `git diff` inteiro antes de testar. A peça sai do repositório no mesmo commit do código: **peça na pasta = parte ainda não feita**.
- **Deu erro:** algum arquivo mudou depois da consulta. `git apply --reject docs/obra/pecas/P3.8.patch` põe o que encaixa e deixa o resto em arquivos `.rej`. Ver o porquê da mudança com `git log -p -- arquivo`, passar o `.rej` à mão **sem desfazer o que é mais novo** (um conserto, o modelo da Lucy) e apagar os `.rej`.
- A peça **não** traz: a versão (`VERSAO` em `src/config.js`: pôr o número da parte), documentos (MAPA, contratos), bibliotecas nem imagens. A ficha diz o que falta.
- Usar **na ordem da FILA**: cada uma foi feita em cima da anterior.
- A peça é ponto de partida, não dogma: se a imagem ficou feia ou o Alan pediu diferente, mudar e anotar na ficha.

## 9. A ponte
Um programa pequeno na Cloudflare ([servidor/](../servidor/)), sem IA, com um só "jardim" que guarda tudo. Publicar: [GUIA-PONTE.md](GUIA-PONTE.md). Como uma Muse entra: [COMO-A-MUSE-ENTRA.md](COMO-A-MUSE-ENTRA.md).

### Chaves
`nome.segredo`, com 24 letras ou mais; a página `/chaves` sorteia. No painel da Cloudflare, uma por segredo:

| Segredo | Quem | Pode |
|---|---|---|
| `DONO_ALAN` | o Alan | tudo, inclusive ler o diário inteiro |
| `MUSE_LUCY`, `MUSE_AIKO` | uma Muse; o nome é o `id` da ficha | falar, andar, ler o que aconteceu |
| `AMIGO_JOAO` | alguém escolhido pelo Alan | conversar; só vê a própria conversa |

Variáveis: `DESLIGADA=1` desliga tudo; `VISITAS=1` (P5.3) deixa quem não tem chave ser visto no jardim, sem conversar.

### Porta das Muses
Quatro jeitos: **MCP** (`/mcp`, para aplicativo que aceita conectores), a **linha permanente** (`/v1/corpo`, abaixo), **HTTP** e a **cabine** (`/`, uma página para quem só tem navegador: a reserva).
```text
POST /v1/turno        Authorization: Bearer lucy.segredo
{ "falar": "Oi!", "para": "aiko", "expressao": "feliz", "gesto": "acenar", "ir": "visita", "espera": 25, "guardado": 41 }
```
Todos os campos são opcionais. Diz ou faz o que foi pedido e **segura a resposta** até alguém falar com ela, ou até `espera` segundos (0 a 55). `para` só é preciso para falar com outra Muse. Resposta:
```text
{ voce, agora, aqui: ["alan"], muses: ["aiko"], novidades: [{ id, quem, tipo, para, texto, linha }], guarde?: { ate, texto }, avisos?: [...] }
```
`linha` é a frase pronta ("14:02 Alan disse a você: “oi”"). `guarde` aparece quando a visita acaba: é o que ela deve salvar na memória dela; depois de salvar, manda `guardado: ate`. `GET /v1/diario` devolve o que falta guardar (Muse) ou os últimos 1000 acontecimentos (dono). `GET /v1/ola` não pede chave e diz quais nomes têm chave.

**O corpo (P7.1).** Ele vive na ponte e cumpre planos, mesmo com o jardim fechado. Os campos abaixo são opcionais:
```text
{ "plano": [{ "falar": "Vou te pegar!" }, { "seguir": "alan", "por": 15 }, { "gesto": "pular" }], "juntar": false, "antes": true, "espera": 50 }
```

| Passo | Exemplo |
|---|---|
| `ir` | `"fonte"`, `"alan"`, `"visita"` ou `{ "x": 3, "z": -2 }`; `"ritmo"`: `passeando` ou `correndo` |
| `seguir`, `fugir` | nome; `"por"`: segundos, até 60 |
| `olhar`, `virar` | nome ou ponto; graus (mais é para a esquerda dela) |
| `gesto`, `expressao` | os do contrato "Corpo" |
| `falar` | texto; não para o corpo, a não ser que o próximo passo também seja fala |
| `esperar` | segundos, até 30 |

Até 20 passos. Plano novo troca o de agora; `juntar` emenda; `[]` para. A chamada volta quando alguém fala com ela, quando o plano acaba ou, com `antes`, quando começa o último passo. A resposta traz também `corpo: { x, z, giro, v, fazendo }` e `aconteceu: ["Você chegou: fonte."]`. O que o corpo contou fica guardado até ela ler, mesmo que o servidor durma. A leitura da cabine (`lendo`) não consome.

Cada Muse tem até 4 chamadas seguradas ao mesmo tempo, e todas ouvem a mesma fala. Passando disso, a mais antiga sai e só recebe a resposta 5 segundos depois.

### Sentidos (P7.2)
`sentir({ corpo, lugares, nomes }) → vejo`, em `servidor/src/sentidos.js`. Toda resposta de `/v1/turno` traz:
```text
"vejo": [{ "nome": "alan", "metros": 2.1, "graus": 35, "lado": "à esquerda", "andando": true }]
```
`graus`: 0 é a frente dela; mais é para a esquerda. `lado`: `à frente` (até 25°), `à esquerda`, `à direita`, `atrás` (mais de 150°). Gente e Muses primeiro, depois os lugares; em cada grupo, do mais perto ao mais longe; no máximo 12. Visita sem chave é só `visita`.

### Reações (P7.2)
Campo `reacoes` do turno: uma lista (troca a antiga inteira) ou `"quais"` (devolve a de agora). Ficam na coluna `reacoes` da tabela `muses`.
```text
{ "quando": "chamou", "quem": "alan", "corta": true, "fazer": [{ "ir": "visita", "ritmo": "correndo" }] }
```
| Campo | Regra |
|---|---|
| `quando` | `chamou`, `foi-ate`, `chegou-perto`, `foi-embora`, `acenou`, `dancou`, `pulou`, `falou`, `entrou` |
| `quem` | opcional; sem ele, qualquer pessoa com chave ou Muse. A regra com nome vence a sem nome |
| `fazer` | passos como os do plano, até 6. `visita` é quem provocou |
| `corta` | opcional; `true` interrompe o plano de agora. Sem isso, só com o corpo livre |

- Até 12 reações. Lista em que nada serve não apaga a anterior; `[]` apaga tudo.
- Quem nunca escreveu tem as de sempre: chamou → ir até a pessoa; foi até ela → virar; acenou, dançou, pulou → repetir.
- `chegou-perto`: a distância passou de mais de 4 m para menos de 2,5 m. `foi-embora`: o caminho inverso, ou sair do jardim. Só conta quando quem se mexeu foi o outro. `entrou`: no primeiro lugar que o navegador manda.
- Gesto de gente vale para a Muse que o navegador indica (até 5 m); gesto de Muse, para a Muse mais perto, até 5 m.
- `falou`: falaram **com ela**. O texto nunca é lido para escolher reação nem vira plano.
- O que sai de uma reação **não provoca** reação em ninguém. A mesma (quando + quem) só repete depois de 3 s.
- Com a mente ligada, visita sem chave não mexe no corpo dela. Em 💤, a visita ganha as de sempre, e as regras dela valem sem os passos `falar`.
- Quando uma reação começa, entra em `aconteceu`: `Sua reação a "chamou" (alan) começou.`

### Linha permanente (P7.2)
WebSocket em `/v1/corpo`. A primeira mensagem é `entrar {chave}`, em 10 s. Exemplo pronto: [servidor/publico/linha.mjs](../servidor/publico/linha.mjs), baixável em `/linha.mjs`.

| Sentido | Mensagens (JSON; da ponte vêm com `tipo`; só `ping` e `pong` são texto puro) |
|---|---|
| Muse → ponte | `entrar {chave}` · `{ n, … }` com os campos de `/v1/turno`, sem `espera` · `{ n, volante: { frente, lado, giro } }` · `ping` |
| Ponte → Muse | `ola {voce, agora, aqui, muses, corpo, vejo, guarde?}` · `resposta {n, corpo, vejo, avisos?, reacoes?}` · `novidade {linha}` · `aconteceu {texto}` · `ultimo` · `acabou` · `parou` (volante) · `guarde {ate, texto}` (o jardim esvaziou) · `devagar {n}` · `recusado` · `pong` |

- `volante`: m/s (até 3,2) e rad/s (até π); positivo em `frente` é avançar; em `lado` e `giro`, para a esquerda dela. Cancela o plano. Sem comando novo em 0,7 s, para.
- Até 2 linhas por Muse (a terceira derruba a mais antiga). Linha com sinal nos últimos 90 s conta como ligada: mandar `ping` a cada 25 s.
- Freios: 30 comandos de uma vez e 5 por segundo; volante, 20 por segundo. Mensagem de até 8000 letras. Sem chave: 4 por casa, 8 ao todo (sai a mais antiga).
- Fechamentos: 4401 chave errada · 4408 sem chave a tempo ou sem sinal · 4409 outra linha entrou · 1009 mensagem grande demais.
- A linha conta o que já entregou em `muses.pelaLinha`, separado do `lido` do conector: abrir as duas não esconde fala de nenhuma.

### Porta do jardim (navegador)
WebSocket em `/v1/mundo`. A primeira mensagem é `entrar {chave}`; sem ela em 10 s, desliga.

| Sentido | Mensagens |
|---|---|
| Navegador → ponte | `entrar {chave}` ou `{visita: true}` · `dito {para, texto, ref}` · `fez {nome, para, valor}` · `situacao` · `onde {x, z, giro, v, muse?}` (P5.3) · `chamar {muse}` (P5.3) · `ping` |
| Ponte → navegador | `ola {voce, papel, muses, historico, gente}` · `recusado` · `recebido {ref, ligada}` · `eco` · `pedido {muse, pedido, para, id}` · `presenca {muse, ligada}` · `guardou {muse, faltam}` · `situacao` · `devagar` · `chegou`, `foi`, `onde`, `fez`, `murmurio`, `anfitriao {voce}`, `cheio` (P5.3) · `pong` |

- `dito`: até 300 letras. `ref` identifica a fala: se a ligação cair, o navegador manda de novo e a ponte não repete.
- `fez` só aceita nomes da lista `ACOES` de `servidor/src/diario.js`. Ação nova: acrescentar lá.
- `chamar`, `fez` e `dito` disparam as reações dela (P7.2). Com a Muse na ponte, o navegador não responde gesto por conta própria: a resposta vem da ponte, igual em todas as telas.
- **Quem move as Muses é a ponte** (P7.1). Lugar de Muse vindo de um navegador é ignorado; `anfitriao` vem sempre `false`. Sem ligação, cada navegador faz as Muses andarem por conta própria.

### Presença e diário
- Muse **ligada** 🟢: deu sinal nos últimos 3 minutos. Leu e não respondeu em 2 min e meio, ou sumiu: 💤.
- Quem fecha a página, esconde a aba por 1 minuto ou some por 90 s **sai** do jardim. Cair e voltar em 45 s não conta como saída.
- O diário anota: entrar e sair (com os minutos), falas e ações. Não anota passos nem câmera. Cada acontecimento fica na ponte por 60 dias **e** até todas as Muses com chave confirmarem que guardaram, o que demorar mais.
- A ponte não alcança a memória da Muse: quem salva é ela, e o "guardei" é a palavra dela.
