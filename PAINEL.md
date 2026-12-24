# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P1.2 — Andar e olhar
ESFORCO: Alto
BASE: 846febe3a940db794bb27cb7422860310bb7f390
ARQUIVOS: src/jogador/controles.js, src/main.js, estilo.css
ULTIMO_COMMIT_DA_PARTE: nenhum

Etapa atual: **1 — Jardim andável** ([plano](docs/ETAPA-1.md))

## Última sessão
- **P1.1 feita:** `index.html`, `estilo.css`, `src/main.js`, `src/mundo/ceu-chao.js` (céu, névoa, gramado, luz do sol com sombras prontas para os objetos).
- **Testado:** `node --check` nos `.js`; Chromium sem tela (WebGL por software), com `three@0.170.0` do npm no lugar do jsDelivr: céu e gramado aparecem, sem erros (só avisos de desempenho do driver), e o canvas acompanha a mudança de 1000×640 para 390×780.
- **Não testado:** carregamento real pelo jsDelivr e aparelho de verdade.
- Na P1.7, planejar a Etapa 2 seguindo [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Pendências do Alan
| O que | Precisa antes de |
|---|---|
| Enviar imagem do avatar da Lucy (frente; se tiver, lado e costas) para `referencias/` | P1.3 (cores) e Etapa 2 (modelo) |
| Enviar imagem do jardim de referência para `referencias/` | P1.3 |
| Ativar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root | P1.6 (se ativar agora, já dá para ver a P1.1) |
| Decidir como fazer o modelo da Lucy (sugestão: VRoid Studio, exportando `.vrm`) | Etapa 2 |
| Dizer o que é um Muse e como a Aiko funciona hoje (IA que se conecta de fora ou personagem criada aqui) | P1.7 |
| Decidir como a Lucy responde: falas fixas ou IA (IA exige um servidor para guardar a chave) | Etapa 3 |
| Enviar imagem e modelo da Aiko | Etapa 4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
