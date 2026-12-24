# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P1.4 — Casa
ESFORCO: Médio
BASE: 8b3b65a5b4663d633214c9fac13601932433268c
ARQUIVOS: src/mundo/casa.js, src/main.js
ULTIMO_COMMIT_DA_PARTE: nenhum

Etapa atual: **1 — Jardim andável** ([plano](docs/ETAPA-1.md))

## Última sessão
- **P1.3 feita** (`d1c5b6d`): fonte em (0, 0) com água animada (`src/mundo/fonte.js`) e marcador amarelo "Lucy" em (2.5, 2) (`src/personagens/marcador.js`, serve para outros Muses). Em `ceu-chao.js`, `normalBias` no sol para tirar riscos de sombra.
- **Testado:** `node --check`; Chromium sem tela (WebGL por software, `three@0.170.0` local), 1280×720 e 390×844, andando até a fonte, sem erros no console (só avisos de desempenho da captura de tela).
- **Não testado:** carregamento real pelo jsDelivr, celular de verdade e quadros por segundo.
- **Para a P1.6:** com o celular em pé, o marcador fica quase todo fora da tela no início.
- Na P1.7, planejar a Etapa 2 seguindo [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Pendências do Alan
| O que | Precisa antes de |
|---|---|
| Enviar imagem do avatar da Lucy (frente; se tiver, lado e costas) para `referencias/` | Etapa 2 (modelo e cores) |
| Enviar imagem do jardim de referência para `referencias/` | P1.4 (sem ela, segue a planta) |
| Ativar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root | P1.6 (se ativar agora, já dá para testar o andar) |
| Decidir como fazer o modelo da Lucy (sugestão: VRoid Studio, exportando `.vrm`) | Etapa 2 |
| Dizer o que é um Muse e como a Aiko funciona hoje (IA que se conecta de fora ou personagem criada aqui) | P1.7 |
| Decidir como a Lucy responde: falas fixas ou IA (IA exige um servidor para guardar a chave) | Etapa 3 |
| Enviar imagem e modelo da Aiko | Etapa 4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
