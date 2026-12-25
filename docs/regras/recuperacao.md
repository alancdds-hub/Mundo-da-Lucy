# Recuperação (trava aberta)

Ler quando o PAINEL.md mostrar `ESTADO: TRAVA`. A conversa anterior parou: a parte é retomada na hora, sem esperar.

A trava tem: `BASE` (hash da `main` antes da parte) e `ARQUIVOS` (os da parte).

**Commit da parte** é o que mexeu em código ou arquivos da parte. Commit só de trava, painel ou documentos do sistema não conta.

## Passos
1. **A `main` ainda anda?** Logo antes de gravar, comparar o hash da `main` com o que foi pego no começo da conversa. Se mudou por um commit de outra conversa, avisar o Alan em 2 linhas e **não gravar**.
2. Listar os commits da `main` desde a `BASE` e ler a ficha da parte em `docs/obra/`. Se a ficha tem **Peça** e o arquivo ainda está em `docs/obra/pecas/`, o código da parte não chegou a ser gravado.
3. **Nenhum commit da parte** depois da trava: recomeçar a parte do zero.
4. **Há commits da parte:** ver os arquivos de cada um e verificar a consistência (o teste da seção 7 de docs/CONTRATOS.md passa, imports e arquivos que dependem uns dos outros estão todos lá).
   - Consistente: terminar só o que falta.
   - Inconsistente: voltar os arquivos da parte ao estado da `BASE` e refazer a parte.
5. Arquivo que não existia na `BASE` e sobrou: aproveitar na parte; se não servir, deixar só um comentário `removido` e anotar no PAINEL.md.
6. Regravar a trava **mantendo a mesma `BASE`** (senão os commits já feitos somem da conta).
7. Contar ao Alan em 2 linhas o que achou e o que fez.

Se a `BASE` não existir mais no histórico, avisar o Alan.
