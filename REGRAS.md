# Regras de revezamento

Várias contas trabalham neste projeto, uma de cada vez. **O GitHub é a única memória.** Cada conversa pode acabar (limite) a qualquer momento.

## Projeto do Claude: um por conta
O projeto do Claude é **por conta**: não passa de uma para outra. Cada conta precisa da **sua própria cópia** do projeto "Mundo da Lucy", criada na primeira conversa da conta com o texto exato de [docs/INSTRUCOES-DO-PROJETO.md](docs/INSTRUCOES-DO-PROJETO.md). O Claude lembra o Alan disso se a conversa estiver fora do projeto.

## Palavra de continuação: `go`
Quando a mensagem de uma conversa nova for `go`: a conversa anterior terminou ou parou; assumir de onde ela parou (trava aberta: retomar; livre: próxima parte). Se vier também um "Problema da conversa anterior", corrigir **só** esse problema e não avançar a fila (a IA monitora pode mandar isso, ver [docs/MONITOR.md](docs/MONITOR.md)).

## Ao começar
1. Pegar o hash da `main`: é a **base** desta conversa.
2. Ler REGRAS.md, PAINEL.md, MAPA.md e FILA.md (pelo hash, para não vir cópia velha) e olhar os últimos commits.
3. `ESTADO: LIVRE` no PAINEL.md: pegar **a primeira parte não concluída** da FILA.md. Uma parte por conversa.
4. `ESTADO: TRAVA`: a conversa anterior parou. **Retomar a parte na hora**, seguindo [docs/regras/recuperacao.md](docs/regras/recuperacao.md). Não há prazo de espera.
5. Gravar a trava **antes** de trabalhar, num commit só do PAINEL.md: `ESTADO: TRAVA`, `PARTE`, `ESFORCO`, `BASE` (hash da `main`), `ARQUIVOS` (os da parte), `ULTIMO_COMMIT_DA_PARTE: nenhum`. Se a gravação falhar, ler de novo: outra conversa pode ter gravado.

## Durante
- Gravar e juntar direto na `main`, sem perguntar. Sem branch nem PR.
- Commits pequenos, com o código da parte na mensagem (`P1.2: andar com teclado`).
- Depois de cada commit da parte, anotar o hash em `ULTIMO_COMMIT_DA_PARTE`.
- A `main` deve sempre abrir sem erro. Não gravar código pela metade que quebre a página.
- Ler o arquivo atual antes de sobrescrever. Nunca forçar push.
- Não mudar a ordem da fila nem as decisões registradas sem o Alan pedir.

## Ao terminar (ou se o limite da conta estiver acabando)
1. FILA.md: marcar a parte. Se não terminou, não marcar.
2. PAINEL.md: o que foi feito, o que foi testado e como, próximo passo, pendências.
3. Parte terminada: tirar a trava (`ESTADO: LIVRE`, `PARTE` e `ESFORCO` da próxima, demais campos `—`). Parte incompleta: **manter** `ESTADO: TRAVA` e escrever o próximo passo exato.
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
- Nunca gravar chaves, tokens ou senhas no repositório.
- Modelos, imagens e sons: só próprios ou com licença que permita o uso; anotar a origem.
- Responder em português, curto e direto.
