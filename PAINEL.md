# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P1.5 — Árvore, flores e cerca
ESFORCO: Médio
BASE: 61973ea39c9740d741bc6c7b08b02ce7e0f9cd60
ARQUIVOS: src/mundo/plantas.js, src/main.js
ULTIMO_COMMIT_DA_PARTE: nenhum

Etapa atual: **1 — Jardim andável** ([plano](docs/ETAPA-1.md))

## Última sessão
- **P1.4 feita** (`5601cf2`): casa em (0, -10) com a porta para a fonte (`src/mundo/casa.js`): paredes, telhado, chaminé, porta e 4 janelas, com as cores de `referencias/jardim-referencia.jpg`.
- **Testado:** `node --check`; Chromium sem tela (WebGL por software, `three@0.170.0` local), 1280×720 e 390×844, sem erros no console. Imagem conferida só em 1280×720.
- **Não testado:** carregamento pelo jsDelivr, celular de verdade e quadros por segundo.
- **Para a P1.5:** a referência tem árvore de copa redonda em bolas, flores pequenas coloridas, pinheirinhos, poste rosa e caminho claro. Poste e caminho não estão na planta.
- **Para a P1.6:** com o celular em pé, o marcador fica quase todo fora da tela no início.
- Na P1.7, planejar a Etapa 2 seguindo [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Pendências do Alan
| O que | Precisa antes de |
|---|---|
| A referência mostra visão em terceira pessoa (você aparece na tela); o plano diz primeira pessoa. Manter ou mudar? | P1.6 |
| Poste rosa e caminho claro da referência: incluir? (sem resposta, segue a planta) | P1.5 |
| Imagem do avatar de lado e costas, se tiver (a de frente já está em `referencias/`) | Etapa 2 |
| Ativar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root | P1.6 (se ativar agora, já dá para testar o andar) |
| Decidir como fazer o modelo da Lucy (sugestão: VRoid Studio, exportando `.vrm`) | Etapa 2 |
| Dizer o que é um Muse e como a Aiko funciona hoje (IA que se conecta de fora ou personagem criada aqui) | P1.7 |
| Decidir como a Lucy responde: falas fixas ou IA (IA exige um servidor para guardar a chave) | Etapa 3 |
| Enviar imagem e modelo da Aiko | Etapa 4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
