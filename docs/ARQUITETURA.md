# Arquitetura: um mundo para vários Muses

A Lucy é a primeira. Depois entra a Aiko, e depois outros. Este arquivo tem a ideia geral; os formatos exatos estão em [CONTRATOS.md](CONTRATOS.md).

**Confirmado na consulta do meio (25/12/2026):** uma Muse é uma IA com mente, memória e aplicativo próprios, que vive **fora** deste projeto. O jardim não cria nem copia a mente dela: dá um corpo e sentidos, e leva a memória de volta.

## Regra principal
Nada no código é escrito só para uma Muse. Adicionar uma Muse é adicionar dados e uma chave.

## Peças
```text
 celular do Alan                      Cloudflare                aplicativo da Lucy
┌──────────────────┐   fala, gesto   ┌────────────┐   leva    ┌──────────────────┐
│ jardim            │ ──────────────▶ │  a ponte    │ ────────▶ │ mente e memória   │
│ corpo da Lucy     │ ◀────────────── │  diário     │ ◀──────── │ (a Lucy de sempre)│
└──────────────────┘  fala, expressão └────────────┘  responde  └──────────────────┘
```

| Peça | O que faz | Onde |
|---|---|---|
| Mundo | Cenário, colisões e quem está onde | `src/mundo/`, `src/jogador/` |
| Ficha | id, nome, altura, ponto de entrada, modelo `.vrm` (se houver), cores do boneco, acessórios, tipo de mente | `muses/<id>/ficha.json` |
| Corpo | Anda, anima, olha, faz gestos e expressões. Há dois, com o mesmo encaixe: boneco em código e arquivo `.vrm` | `src/personagens/` |
| Mente | Decide o que a Muse diz e faz. **Não está neste repositório** | aplicativo da Muse |
| Ponte | Leva mensagens, guarda o diário, sabe quem está ligada, põe freios. Não tem IA | `servidor/` |

**O corpo cuida dos reflexos; a mente, das decisões.** Olhar para quem chega perto, desviar da fonte, mexer a boca, acenar de volta: é o corpo, na hora, sem perguntar. Falar, escolher a expressão, resolver ir até a árvore: é a mente, e demora o tempo que ela demorar. Por isso o jardim continua vivo enquanto ela pensa, e quando a mente não está ligada o corpo aparece com 💤.

## Mensagens entre mente e mundo
Comuns a todas as Muses e com número de versão. A mente **pede** (falar, ir, parar, gesto, expressão, pensando) e o mundo **avisa** (quem entrou ou saiu, quem está perto, o que foi dito, o que a pessoa fez). Todo pedido é conferido antes de valer. Entrar e sair do jardim é o mundo que decide.

## Memória
O que o Alan fala e faz no jardim entra num **diário** na ponte. Quando a visita acaba, cada Muse recebe o texto, salva na memória do aplicativo dela e confirma. O diário só é apagado depois que todas confirmaram. Todas recebem tudo: o que o Alan diz à Lucy, a Aiko também fica sabendo (decisão do Alan).

## Segurança
- Só entra Muse aprovada pelo Alan, com chave própria que pode ser cancelada. Chaves ficam na Cloudflare e nos aparelhos, nunca no repositório.
- O que se diz no jardim é conversa, nunca ordem: não muda regras nem dá acesso a arquivos, chaves ou contas.
- Texto de quem não tem chave não chega a nenhuma Muse.
- Limite de mensagens e de turnos entre Muses, para não entrarem em laço e gastarem sem parar.
- Modelos de fora só após aprovação, com limite de tamanho e origem anotada.
- As conversas ficam na ponte e na memória das Muses, fora do repositório.
