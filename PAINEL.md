# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P1.3 — Fonte e marcador da Lucy
ESFORCO: Médio
BASE: 0272b24a421a3983086765f02508d381d7a4392e
ARQUIVOS: src/mundo/fonte.js, src/main.js
ULTIMO_COMMIT_DA_PARTE: nenhum

Etapa atual: **1 — Jardim andável** ([plano](docs/ETAPA-1.md))

## Última sessão
- **P1.2 feita** (`c80653b`): `src/jogador/controles.js` (WASD/setas, arrastar o mouse; no toque, joystick à esquerda e olhar à direita), 3 m/s, limite de ±14,5.
- **Testado:** `node --check`; Chromium sem tela (WebGL por software, `three@0.170.0` local): as 8 teclas, mouse, inclinação máxima, parar ao perder o foco, mesma distância a 15/30/60/144 quadros por segundo, limites, toque simulado com dois dedos, sem erros no console.
- **Não testado:** carregamento real pelo jsDelivr, celular e teclado de verdade.
- Na P1.7, planejar a Etapa 2 seguindo [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Pendências do Alan
| O que | Precisa antes de |
|---|---|
| Enviar imagem do avatar da Lucy (frente; se tiver, lado e costas) para `referencias/` | P1.3 (cores) e Etapa 2 (modelo) |
| Enviar imagem do jardim de referência para `referencias/` | P1.3 |
| Ativar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root | P1.6 (se ativar agora, já dá para testar o andar) |
| Decidir como fazer o modelo da Lucy (sugestão: VRoid Studio, exportando `.vrm`) | Etapa 2 |
| Dizer o que é um Muse e como a Aiko funciona hoje (IA que se conecta de fora ou personagem criada aqui) | P1.7 |
| Decidir como a Lucy responde: falas fixas ou IA (IA exige um servidor para guardar a chave) | Etapa 3 |
| Enviar imagem e modelo da Aiko | Etapa 4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
