# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P1.6 — Colisões, teste no celular e publicação
AVISO: revisão do Opus em andamento (24/12/2026, só documentos). Não começar nenhuma parte até este aviso sair.
ESFORCO: Alto
BASE: 4c01fca4c5891843d9220d152fb563ff9f264bdf
ARQUIVOS: src/jogador/colisao.js, src/jogador/controles.js, src/main.js, estilo.css
ULTIMO_COMMIT_DA_PARTE: 616626bd9c98c0eb85c251da5b6b1fe01e221d47

Etapa atual: **1 — Jardim andável** ([plano](docs/ETAPA-1.md))

## Próximo passo exato
O código da P1.6 está pronto. Falta só o que depende do Alan:
1. Ativar o GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
2. Abrir no celular `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` (em pé e deitado).
3. Conferir: abre; anda e olha; não atravessa fonte, casa, árvore, cerca nem a Lucy; 30 fps ou mais.

Se passou: marcar P1.6 na FILA.md, `ESTADO: LIVRE` e `PARTE: P1.7` (Esforço: Máximo). Se não passou: corrigir o que o Alan relatar. Se a mensagem for só `go`, perguntar o resultado do teste.

## Última sessão
- **P1.6, código** (`616626b`): `src/jogador/colisao.js` (desliza nos obstáculos, passos curtos); com o celular em pé o campo de visão abre (o marcador da Lucy aparece no início); `?fps` mostra os quadros por segundo. `devicePixelRatio` já era limitado a 2.
- **Testado:** `node --check`; 1 milhão de passos simulados sem atravessar; Chromium sem tela (WebGL por software, `three@0.170.0` local) em 1280×720, 390×844 e 844×390, sem erros no console; andar até a fonte com teclado e com joystick de toque para na borda.
- **Não testado:** GitHub Pages (não deu para ver se está ativo), carregamento pelo jsDelivr, celular de verdade e quadros por segundo (o valor do teste por software não vale).
- Canteiros, flores e pinheirinhos continuam atravessáveis (são baixos). Com o celular em pé, a árvore só aparece ao virar.
- Na P1.7, planejar a Etapa 2 seguindo [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Pendências do Alan
| O que | Precisa antes de |
|---|---|
| Ativar o GitHub Pages e testar no celular (passos acima) | fechar a P1.6 |
| A referência mostra visão em terceira pessoa (você aparece na tela); o plano diz primeira pessoa. Manter ou mudar? (a P1.6 manteve primeira pessoa) | P1.7 |
| Poste rosa e caminho claro da referência: incluir? (a P1.5 seguiu a planta, sem eles) | quando quiser |
| Imagem do avatar de lado e costas, se tiver (a de frente já está em `referencias/`) | Etapa 2 |
| Decidir como fazer o modelo da Lucy (sugestão: VRoid Studio, exportando `.vrm`) | Etapa 2 |
| Dizer o que é um Muse e como a Aiko funciona hoje (IA que se conecta de fora ou personagem criada aqui) | P1.7 |
| Decidir como a Lucy responde: falas fixas ou IA (IA exige um servidor para guardar a chave) | Etapa 3 |
| Enviar imagem e modelo da Aiko | Etapa 4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
