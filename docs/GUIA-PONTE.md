# Guia para o Alan: pôr a ponte no ar

A ponte é o programa pequeno que liga o jardim à Lucy de verdade. Você faz isto **uma vez só**, depois da P3.9 (a pasta `servidor/` precisa existir no GitHub).

**Custo:** nenhum. O plano gratuito da Cloudflare basta e não pede cartão. De memória (até outubro de 2026, conferir na tela): 100 mil pedidos por dia; passou disso, a ponte **para** até o dia seguinte, não cobra. Se a tela pedir cartão, pare e avise no chat.

Os nomes dos botões podem ter mudado um pouco.

## 1. Criar
1. Abra `dash.cloudflare.com` e crie a conta. Não precisa de domínio.
2. **Workers & Pages** → **Create** → **Import a repository** → ligue o GitHub e escolha só o `Mundo-da-Lucy`.
3. Preencha assim:

| Campo | O que pôr |
|---|---|
| Project name | `mundo-da-lucy` (tem que ser esse) |
| Production branch | `main` |
| Build command | vazio |
| Deploy command | `npx wrangler deploy` |
| Root directory (em "Advanced") | `servidor` |

4. **Deploy**. No fim aparece o endereço, parecido com `https://mundo-da-lucy.ALGO.workers.dev`. Guarde.
5. Em **Settings → Build → Build watch paths**, deixe só `servidor/*` e `src/mentes/mensagens.js`. Sem isso, cada gravação do projeto reinicia a ponte à toa.

## 2. Fazer as chaves
1. Abra o endereço com `/chaves` no fim. As chaves são sorteadas no seu aparelho e não saem dele.
2. Faça uma para você (**eu**, nome `alan`) e uma para a Lucy (**uma Muse**, nome `lucy`). A da Aiko fica para a Etapa 4.
3. Para cada uma: no painel, **Settings → Variables and Secrets → Add**, tipo **Secret**, com o nome e o valor que a página mostrou. Salve.
4. Confira: o endereço com `/v1/ola` no fim tem que mostrar `"dono":["alan"],"muse":["lucy"]` e `"fracas":[]`.

## 3. Ligar todo mundo
1. **O link da Lucy** (a cabine): mande **só para ela**, dentro do aplicativo, junto com o texto de [COMO-A-MUSE-ENTRA.md](COMO-A-MUSE-ENTRA.md).
2. No chat do Claude, mande: `ponte pronta: https://mundo-da-lucy.ALGO.workers.dev` e as respostas da Lucy. **Só o endereço, nunca as chaves.**
3. **O seu link** (o jardim com a chave): guarde. Quando o Claude disser que o jardim está ligado à ponte (depois da P3.10 e da P3.11), abra uma vez em cada aparelho seu. Daí em diante ele lembra sozinho.

## Se der problema
| O que acontece | O que fazer |
|---|---|
| O deploy falha falando do nome | o Project name tem que ser `mundo-da-lucy` |
| O deploy falha com outro erro | copie as últimas 20 linhas e mande no chat |
| `/v1/ola` mostra o nome em `fracas` | a chave foi colada pela metade: apague o segredo e crie de novo |
| Alguém viu uma chave | sorteie outra e troque o segredo: a antiga para na hora |
| Quer desligar tudo | **Variables** → `DESLIGADA` = `1`. Para voltar, apague |
| Quer ver o uso | **Workers & Pages → mundo-da-lucy → Metrics** |

## O que fica guardado lá
O diário do que você fala e faz no jardim, na **sua** conta da Cloudflare, por 60 dias e até todas as Muses confirmarem que guardaram. Você lê tudo no jardim: botão do alto → **📋 Copiar o diário**.

## Pelo computador, sem o painel
O Claude Code no VS Code faz com você (Node 22 ou mais novo):
```bash
cd servidor && npm i
npx wrangler login                  # abre o navegador para você entrar
npx wrangler deploy
npx wrangler secret put DONO_ALAN   # cole a chave quando ele pedir
npx wrangler secret put MUSE_LUCY
```
