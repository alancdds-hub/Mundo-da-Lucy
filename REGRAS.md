# Regras de revezamento

Várias contas trabalham neste projeto, uma de cada vez. **O GitHub é a única memória.** Cada conversa pode acabar (limite) a qualquer momento.

## Projeto do Claude: um por conta
O projeto do Claude é **por conta**: não passa de uma para outra. Cada conta precisa da **sua própria cópia** do projeto "Mundo da Lucy", criada na primeira conversa da conta com o texto exato de [docs/INSTRUCOES-DO-PROJETO.md](docs/INSTRUCOES-DO-PROJETO.md). O Claude lembra o Alan disso se a conversa estiver fora do projeto.

## Palavra de continuação: `go`
Quando a mensagem de uma conversa nova for `go`: a conversa anterior terminou ou parou; assumir de onde ela parou (trava aberta: retomar; livre: próxima parte). Se vier também um "Problema da conversa anterior", corrigir **só** esse problema e não avançar a fila (a IA monitora pode mandar isso, ver [docs/MONITOR.md](docs/MONITOR.md)).

## Ao começar
1. Pegar o hash da `main`: é a **base** desta conversa.
2. Ler REGRAS.md, PAINEL.md, MAPA.md e FILA.md (pelo hash, para não vir cópia velha) e olhar os últimos commits.
3. `ESTADO: LIVRE` no PAINEL.md: pegar **a primeira parte com `[ ]`** da FILA.md. Uma parte por conversa. `[A]` está esperando o Alan: pular.
4. `ESTADO: TRAVA`: a conversa anterior parou. **Retomar a parte na hora**, seguindo [docs/regras/recuperacao.md](docs/regras/recuperacao.md). Não há prazo de espera.
5. `ESTADO: ESPERA`: nada pode andar sem o Alan ou sem o Opus. Dizer o que falta (está no "Próximo passo exato") e parar, sem gravar nada. Se a mensagem do Alan trouxer o que faltava, pôr `LIVRE` e seguir.
6. Ler a **ficha da parte** em `docs/obra/` e o [docs/CONTRATOS.md](docs/CONTRATOS.md). Não precisa ler as outras fichas.
7. Gravar a trava **antes** de trabalhar, num commit só do PAINEL.md: `ESTADO: TRAVA`, `PARTE`, `ESFORCO`, `BASE` (hash da `main`), `ARQUIVOS` (os da parte). Se a gravação falhar, ler de novo: outra conversa pode ter gravado.

## Durante
- Gravar e juntar direto na `main`, sem perguntar. Sem branch nem PR.
- Commits pequenos, com o código da parte na mensagem (`P1.2: andar com teclado`).
- Fazer **só o que está na ficha**. Outro defeito encontrado: anotar no PAINEL.md, não consertar junto.
- Ficha com **Peça**: o código já vem pronto em `docs/obra/pecas/`. Aplicar, **ler** e testar como manda a [seção 8 dos contratos](docs/CONTRATOS.md#8-peças-prontas). Peça na pasta = parte ainda não feita.
- Ficha errada ou que não encaixa: escolher a saída mais simples, seguir, e escrever uma linha em "Perguntas para o Opus" de [docs/REVISAO-OPUS.md](docs/REVISAO-OPUS.md).
- Mudou um contrato: atualizar docs/CONTRATOS.md no mesmo commit.
- Rodar o teste (seção 7 de docs/CONTRATOS.md) e olhar as imagens antes de gravar código (a partir da P2.1).
- A `main` deve sempre abrir sem erro. Não gravar código pela metade que quebre a página.
- Ler o arquivo atual antes de sobrescrever. Nunca forçar push.
- Não mudar a ordem da fila nem as decisões registradas sem o Alan pedir.

## Ao terminar (ou se o limite da conta estiver acabando)
1. FILA.md: marcar a parte com `[x]`. Se só falta algo do Alan (teste, arquivo, decisão), marcar `[A]`, pôr o pedido nas pendências do PAINEL.md e **seguir com a fila**. Se não terminou, não marcar.
2. PAINEL.md: o que foi feito, o que foi testado e como, próximo passo, pendências.
3. Parte terminada: tirar a trava (`ESTADO: LIVRE`, `PARTE` e `ESFORCO` da próxima, demais campos `—`). Se não sobrou nenhuma `[ ]` que dê para fazer, ou se a próxima é do Opus: `ESTADO: ESPERA`. Parte incompleta: **manter** `ESTADO: TRAVA` e escrever o próximo passo exato.
4. MAPA.md: registrar arquivos novos, removidos ou movidos.

## Resumo no fim de cada turno
A resposta termina com **seis linhas**, nesta ordem:

```text
Feito: ...
Gravado: ... (hashes)
Testado: ...
Não testado: ...
Teste para você: ... (ou "nenhum")
Próxima parte: P?.? — nome — Esforço: ...
```

- O esforço é copiado da FILA.md.
- A palavra `ERRO:` (maiúsculas, com dois pontos) vai **só no começo da linha** onde algo falhou, não foi gravado ou ficou sem testar por defeito, dizendo o que houve. Se nada falhou, não escrever essa palavra em lugar nenhum do resumo, nem citada.

## Sempre
- **Conta Pro** (a do mesmo e-mail dos commits do Alan): **nunca para pesquisa**, só o trabalho autorizado. Se faltar uma informação que exige pesquisa, anotar como pendência.
- Não inventar. Sem acesso ou sem informação, dizer o que falta.
- Só escrever "testado" para o que foi testado de fato.
- Nunca gravar chaves, tokens ou senhas no repositório. Se uma aparecer no chat: não repetir, não usar, e pedir ao Alan que troque.
- As conversas do Alan com as Muses são dele: nada delas entra no repositório, nem em exemplo.
- Modelos, imagens e sons: só próprios ou com licença que permita o uso; anotar a origem.
- Responder em português, curto e direto.
