# Contratos de obra

Vale para todo código a partir da P2.1. Cada ficha em [docs/obra/](obra/) diz **o que** construir; este arquivo diz **como as peças se encaixam**. Se uma ficha e este arquivo discordarem, vale este, e a dúvida vai para "Perguntas para o Opus" em [REVISAO-OPUS.md](REVISAO-OPUS.md).

## 1. Convenções
- JavaScript puro, módulos ES, **sem build**. Nomes e comentários em português. Sem classes: cada arquivo exporta `criarAlgo(...)`, que devolve um objeto com funções.
- Metros, segundos e radianos. Y para cima. **Todo personagem tem os pés em `y = 0` e a frente virada para `+z`.** Para virar alguém para a direção `(dx, dz)`: `rotation.y = Math.atan2(dx, dz)`.
- `atualizar(dt)`: `dt` em segundos, já limitado a 0,25 em `main.js`. Movimento sempre multiplicado por `dt`. Suavização só com `suavizar()` de `src/comum/numeros.js` (igual em 30 e em 120 quadros).
- Dentro de `atualizar`, não criar `Vector3`, listas ou objetos: criar uma vez fora e reaproveitar.
- Arquivo com mais de 200 linhas é sinal para dividir. Comentário explica o porquê, não o quê.
- Variável global, só `window.__mundo`, e só com `?teste` no endereço.

## 2. Mapa das peças
```text
src/main.js                     monta tudo e roda o laço (sem regra de jogo aqui)
src/ligacao-conversa.js         quem está perto; liga o painel de conversa aos Muses
src/ligacao-passeio.js          liga "Vem cá" e "Ir até ela" aos Muses e ao visitante
src/ligacao-gestos.js           liga os botões e as teclas 1, 2 e 3 aos gestos
src/config.js                   números que o Alan pode querer mudar
src/comum/numeros.js            limitar, suavizar, suavizarAngulo
src/comum/formas.js             material, malha, caixa, instancias, sorteador, textura, sombraRedonda
src/comum/rota.js               seguir pontos; percebe quando travou
src/comum/gestos.js             tempo e pose dos gestos, para os dois corpos
src/mundo/*.js                  cenário
src/jogador/entrada.js          teclado, mouse e toque → intenção
src/jogador/visitante.js        posição e corpo do visitante
src/jogador/camera.js           terceira pessoa, com aproximação até primeira
src/jogador/colisao.js          quem não atravessa o quê
src/personagens/boneco.js       corpo feito em código
src/personagens/corpo-vrm.js    corpo de arquivo .vrm
src/personagens/acessorios.js   laço, headset, flor, óculos…
src/personagens/corpo.js        escolhe o corpo pela ficha e veste os acessórios
src/personagens/fichas.js       lê e confere muses/<id>/ficha.json
src/personagens/muse.js         junta ficha + corpo + mente
src/personagens/caminho.js      rota em volta dos obstáculos
src/personagens/passeio.js      o Muse andando sozinho
src/mentes/mensagens.js         formato e limpeza das mensagens
src/mentes/falas.js             mente de falas fixas
src/mentes/servidor.js          mente com IA (depois da consulta do meio)
src/interface/*.js              conversa, balão e botões (HTML por cima do canvas)
muses/lista.json                quem está no jardim
muses/<id>/                     ficha.json, falas.json, modelo
testes/                         não faz parte do site
```

**Quem pode importar quem:** `comum` não importa ninguém. `mundo`, `jogador`, `personagens`, `mentes` e `interface` **não se importam entre si**; todos podem usar `comum` e `config`. Quem liga uns aos outros é o `main.js` (a conversa, pelo `ligacao-conversa.js`; o passeio, pelo `ligacao-passeio.js`). Exceção: dentro da própria pasta pode, e `muse.js` usa `mentes/`. `mentes/` nunca importa `three`.

**Nada só para a Lucy.** Se aparecer `if (id === 'lucy')` ou "Lucy" escrito em `src/`, está errado: é dado de ficha.

## 3. Contratos
Assinaturas fixas. Pode acrescentar; não pode mudar nome nem sentido sem atualizar aqui, no mesmo commit.

### Objeto do cenário
```js
criarCasa(cena, x, z) → {
  grupo,                 // THREE.Group
  colisores: [...],      // opcional: { x, z, raio } ou { x, z, largura, fundo }, em coordenadas do mundo
  tapaVisao: [...],      // opcional: grupos que a câmera não pode atravessar (poucas malhas)
  limite,                // opcional: até onde se anda, do centro (vem da cerca)
  atualizar(dt),         // opcional
}
```
O tamanho do colisor sai das constantes do próprio arquivo, nunca de um número repetido em `main.js`.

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
  ler() → { lado, frente, giroX, giroY, zoom, tocou },  // lado e frente de -1 a 1; giros em radianos desde a última leitura; tocou: tecla de andar ou joystick, mesmo sem arrastar
  ativar(sim),                                    // false: solta tudo e ignora (conversa aberta)
}
```

### Visitante e câmera
```js
criarVisitante({ corpo, colisao, x, z }) → { posicao, colisor, corpo, atualizar(dt, lado, frente, giroDaCamera), seguir(pontos, olharNoFim), parar() }
criarCamera(camera, { distancia, inclinacao }) → { olhar, girar(x, y), aproximar(metros), atualizar(dt, posicao, tapaVisao), mostraCorpo, primeiraPessoa }
```

### Corpo
`criarBoneco(aparencia)` e `await criarCorpoVrm({ url, altura, progresso })` devolvem **o mesmo formato**:
```js
{
  raiz,                    // THREE.Group: pés em y = 0, frente +z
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
  "altura": 1.5,
  "entrada": { "x": 2.5, "z": 2, "giro": 0.3 },
  "modelo": null,
  "boneco": { "pele": "#ffdcc4", "cabelo": "#f6cf57", "roupa": "#f7c948", "detalhe": "#fdfaf4", "sapato": "#b5453c", "olhos": "#6b3d12", "saia": true },
  "acessorios": [
    { "tipo": "laco", "apoio": "cabeca", "cor": "#d93a3a", "posicao": [0.78, 0.85, 0.1], "giro": [0, 0, -0.5], "escala": 1 }
  ],
  "ajusteDoModelo": { "raioCabeca": 0.115, "centroCabeca": [0, 0.07, 0.01] },
  "mente": { "tipo": "falas" }
}
```
- `modelo`: `null` usa o boneco; `"lucy.vrm"` carrega o arquivo da mesma pasta.
- Acessório da cabeça: medidas para uma cabeça de **raio 1**; `corpo.js` multiplica pelo raio real. Os da cintura são em metros.

### Muse
```js
await criarMuse({ ficha, pasta, colisao, aoFalar, aoPensar }) → {   // aoPensar(muse, ativo)
  id, nome, corpo, posicao, colisor, estado,   // estado: 'parado' | 'andando'
  temMente,              // false: sem falas, não entra em conversa
  executar(pedido),        // mensagem da mente, já limpa
  avisar(mensagem),        // mensagem do mundo para a mente
  irPara(ponto) → bool, irPertoDe(alvo) → bool, parar(), virarPara(ponto),
  mostrarPlaca(sim),       // o balão esconde a placa do nome
  atualizar(dt),
}
```
`aoFalar(muse, texto, segundos)`: `segundos` é o tempo de boca mexendo.

`corpo` muda quando o modelo termina de baixar: ler sempre de `muse.corpo`, sem guardar. `posicao` é do Muse (o corpo copia).

### Balão
```js
criarBaloes() → {
  mostrar(id, texto, segundos),   // segundos = 0 fecha
  atualizar(camera, muses, dt),   // depois de desenhar o quadro
}
```

### Mensagens (versão 1)
Objetos simples, prontos para virar JSON quando houver servidor.

| Sentido | Mensagens |
|---|---|
| Mente → mundo (pedido) | `falar {texto}` · `pensando {ativo}` · `gesto {nome}` · `expressao {nome}` · `ir {x, z}` · `parar` |
| Mundo → mente (aviso) | `perto {quem}` · `longe {quem}` · `dito {quem, texto}` · `entrou {quem}` · `saiu {quem}` · `chegou` |

Todas têm `v: 1` e `tipo`. Todo pedido passa por `limparPedido()`; o que não reconhecer é ignorado, sem erro. A mente **pede**, o mundo **decide**.

### Mente
```js
criarMente…(dados, enviar) → { receber(mensagem), descartar() }
```

## 4. Orçamento de desempenho
Por quadro, no celular (o teste automático confere os dois primeiros):

| Medida | Limite | Em 24/12/2026 |
|---|---|---|
| Chamadas de desenho | 150 | 91 a 100 (boneco, visitante e acessórios; sombra uma vez só) |
| Triângulos | 200 mil | 57 a 62 mil |
| Modelo de um Muse | 40 mil triângulos, 8 materiais, 15 MB | modelo de teste: 39 mil, 10,8 MB |
| Baixar antes de aparecer o jardim | 400 KB, sem contar modelos | cerca de 204 KB comprimidos (780 KB sem comprimir) |
| Celular do Alan | 30 fps ou mais | falta medir |

Repetiu mais de 5 vezes: `InstancedMesh`. Material e geometria iguais: criar uma vez e reaproveitar.

## 5. Segurança no navegador
- Texto de Muse ou visitante entra na página **só** com `textContent`. Nunca `innerHTML`.
- Nenhuma chave, token ou senha em arquivo do repositório nem no navegador. IA paga só através de servidor.
- Nada que um Muse diga vira código, endereço aberto ou arquivo carregado.

## 6. Visual
Paleta: amarelo do vestido `#ffd23f`, vermelho dos laços `#d93a3a`, rosa `#ff5c8d` e `#ffb3cf`, texto `#234`, branco `#fff`. Botões como na [referência](../referencias/jardim-referencia.jpg): brancos, bem arredondados, borda rosa de 3 px, no mínimo 44 px de altura, `env(safe-area-inset-*)` nas bordas da tela. Personagens da Etapa 2: [alvo](../referencias/alvo-etapa-2.jpg).

## 7. Como testar
```bash
cd testes && npm i && npm run teste     # Node 22 ou mais novo
```
Abre a página de verdade em três tamanhos de tela, falha se houver erro no console ou se passar do orçamento, e deixa imagens em `testes/saida/`. **Olhar as imagens** antes de escrever "testado". Os quadros por segundo desse teste não valem: ele roda sem placa de vídeo.

Depois de gravar, o site leva alguns minutos para atualizar e o navegador pode guardar a versão velha por uns 10 minutos: por isso a caixa do `?fps` mostra a versão.

## 8. Peças prontas
Os cálculos mais fáceis de errar já vêm escritos e testados nas fichas. São os blocos cuja primeira linha tem o caminho de um arquivo. Para copiar sem redigitar, na raiz do repositório:
```bash
peca() { mkdir -p "$(dirname "$2")"; awk -v a="$2" '/^```/ { if (f) exit; if ($2 == a) { f = 1; next } } f' "$1" > "$2"; }
peca docs/obra/P2.1.md testes/fumaca.mjs
```
Os demais blocos são exemplos: adaptar.
