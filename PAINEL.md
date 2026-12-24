# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P1.6 — Colisões, teste no celular e publicação
ESFORCO: Alto
BASE: 4c01fca4c5891843d9220d152fb563ff9f264bdf
ARQUIVOS: src/jogador/colisao.js, src/jogador/controles.js, src/main.js, index.html, estilo.css
ULTIMO_COMMIT_DA_PARTE: nenhum

Etapa atual: **1 — Jardim andável** ([plano](docs/ETAPA-1.md))

## Última sessão
- **P1.5 feita** (`2da1160`): `src/mundo/plantas.js` com árvore em (-8, -2), 5 canteiros, flores junto à cerca, pinheirinhos e cerca em ±15. Itens repetidos usam instâncias.
- **Testado:** `node --check`; Chromium sem tela (WebGL por software, `three@0.170.0` local), 1280×720 e 390×844, sem erros no console; imagens conferidas nos dois tamanhos.
- **Não testado:** carregamento pelo jsDelivr, celular de verdade e quadros por segundo.
- **Para a P1.6:** com o celular em pé, o marcador fica quase todo fora da tela e a árvore não aparece no início.
- **Para a P1.6 (colisões):** fonte (raio 1,9 em 0, 0), casa (6 × 4,5 em 0, -10), tronco (raio 0,42 em -8, -2) e cerca. Canteiros, flores e pinheirinhos podem ser atravessados.
- Na P1.7, planejar a Etapa 2 seguindo [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Pendências do Alan
| O que | Precisa antes de |
|---|---|
| A referência mostra visão em terceira pessoa (você aparece na tela); o plano diz primeira pessoa. Manter ou mudar? | P1.6 |
| Poste rosa e caminho claro da referência: incluir? (a P1.5 seguiu a planta, sem eles) | quando quiser |
| Imagem do avatar de lado e costas, se tiver (a de frente já está em `referencias/`) | Etapa 2 |
| Ativar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root | P1.6 (se ativar agora, já dá para testar o andar) |
| Decidir como fazer o modelo da Lucy (sugestão: VRoid Studio, exportando `.vrm`) | Etapa 2 |
| Dizer o que é um Muse e como a Aiko funciona hoje (IA que se conecta de fora ou personagem criada aqui) | P1.7 |
| Decidir como a Lucy responde: falas fixas ou IA (IA exige um servidor para guardar a chave) | Etapa 3 |
| Enviar imagem e modelo da Aiko | Etapa 4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
