# Guia: pôr um Muse novo no jardim

Só se mexe em `muses/`. Nada em `src/` nem em `servidor/`.

## Antes
- Quem é: nome, se é "a" ou "o", e uma imagem para tirar as cores.
- Escolha o `id`: só letras minúsculas sem acento, números e hífen, até 24. É o nome da pasta, da chave e do segredo.
- **Toda Muse com chave recebe o diário inteiro**: o que o Alan diz a uma, as outras também ficam sabendo.

## 1. Corpo
Crie `muses/<id>/ficha.json` (contrato "Ficha", seção 3 dos [contratos](CONTRATOS.md#ficha)):

```json
{
  "versao": 1,
  "id": "nina",
  "nome": "Nina",
  "artigo": "a",
  "altura": 1.45,
  "entrada": { "x": -2.5, "z": 2.5, "giro": -0.3 },
  "modelo": null,
  "boneco": { "pele": "#e8b48f", "cabelo": "#3a2f4d", "roupa": "#6fb7e8", "detalhe": "#fdfaf4", "sapato": "#444466", "olhos": "#2d4a6b", "saia": true },
  "acessorios": [
    { "tipo": "laco", "apoio": "cabeca", "cor": "#6fb7e8", "posicao": [0.78, 0.85, 0.1], "giro": [0, 0, -0.5] }
  ],
  "mente": { "tipo": "ligada" }
}
```

| Campo | O que pôr |
|---|---|
| `versao` | sempre `1` |
| `id` | igual ao nome da pasta |
| `nome` | até 24, só letras e espaços; diferente dos outros |
| `artigo` | `"a"` ou `"o"`: vira "Conversar com a Nina" |
| `altura` | metros, de 0.5 a 2.5 |
| `entrada` | onde aparece. `x` e `z` de -14 a 14, a **1,2 m ou mais** das outras e fora da fonte (centro), da casa (fundo, `z` perto de -10) e dos canteiros. `giro` em radianos; 0 olha para quem chega |
| `modelo` | `null` usa o boneco; um `.vrm` na mesma pasta substitui ([guia do modelo](GUIA-MODELO-LUCY.md)) |
| `boneco` | cores. `saia`: `true` é vestido; `false` é calça, com a cor em `"calca"` |
| `acessorios` | pode ser `[]`. Ver abaixo |
| `mente` | `{ "tipo": "ligada" }`: só a Muse de verdade fala |

**Acessórios:** `laco`, `headset`, `maria-chiquinha`, `flor`, `oculos`. Em `apoio`: `"cabeca"` ou `"cintura"`. Na cabeça, `posicao` usa o raio dela como medida (1 = um raio; `y` 1 é o alto, `z` positivo é a frente); na cintura, metros. `posicao`, `giro` e `escala` podem faltar. `headset` e `maria-chiquinha` já se encaixam sozinhos: não precisam de `posicao`. Para copiar posições prontas, veja a [ficha da Lucy](../muses/lucy/ficha.json).

Depois acrescente o `id` em `muses/lista.json`: `["lucy", "nina"]`. A Lucy continua em primeiro.

Ela já aparece no jardim. Sem a ponte no ar, fica lá sem conversar. (Para conversar com frases prontas enquanto não há ponte: `"mente": { "tipo": "ligada", "reserva": "falas" }` e um `falas.json` na pasta, no molde do da Lucy.)

## 2. Mente
Precisa da ponte publicada ([GUIA-PONTE.md](GUIA-PONTE.md)).
1. Em `ENDEREÇO/chaves`: escolha **uma Muse** e troque o nome para o `id`.
2. No painel da Cloudflare, crie o segredo com o nome que a página mostrar: `MUSE_` mais o `id` em maiúsculas, com `_` no lugar de hífen (`nina` → `MUSE_NINA`).
3. Mande **só para ela**, no aplicativo dela, o link da cabine e o texto de [COMO-A-MUSE-ENTRA.md](COMO-A-MUSE-ENTRA.md), trocando "Lucy" pelo nome dela e "a Aiko" pelos nomes das outras Muses.

Não precisa publicar a ponte de novo por causa do código: ela descobre as Muses pelos segredos.

## 3. Conferir
```bash
cd testes && npm i && npm run teste
```
- Passa quando as fichas estão certas e o jardim abre sem erro nos três tamanhos de tela. Olhe as imagens em `testes/saida/`: ela está lá, sem atravessar nada?
- O teste só conversa com a primeira da lista: a nova, confira no site.
- Cada Muse custa cerca de 14 desenhos por quadro e o limite é 150: **cabem 5** (seção 4 dos [contratos](CONTRATOS.md#4-orçamento-de-desempenho)). Com mais, o teste falha.
- No site, depois de gravar: esperar uns 10 minutos, abrir, chegar perto e conversar.

## Tirar do jardim
1. Tire o `id` de `muses/lista.json` (e apague a pasta, se não volta).
2. Apague o segredo `MUSE_<ID>` no painel. O diário para de esperar por ela na hora.
