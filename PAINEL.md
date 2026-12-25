# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P2.6 — Muse por ficha
ESFORCO: Alto
BASE: a88bd706838ccc56f41dc9449ffa40a1d0984ccb
ARQUIVOS: muses/, src/personagens/{fichas,corpo,muse,placa}.js (sai marcador.js), src/main.js, src/config.js, testes/fichas.test.js, PAINEL.md, FILA.md, MAPA.md

Etapa atual: **2 — Lucy 3D** ([fila](FILA.md))

## Próximo passo exato
Fazer a P2.6 seguindo [docs/obra/P2.6.md](docs/obra/P2.6.md). Saem junto, em `src/main.js`: o boneco de conferência em `(1.2, 5)` (hoje sem colisor: o visitante passa por dentro) e o colisor fixo da Lucy.

## Última sessão
- **P2.5 — Terceira pessoa:** `controles.js` virou `entrada.js`, `visitante.js` e `camera.js`. O visitante tem corpo (boneco de azul) e a câmera fica atrás.
- Testado: `npm run teste` passou (96 desenhos, 59 mil triângulos) e agora confere que o visitante andou. Em roteiro à parte, sem gravar no repositório: arrastar nos quatro sentidos, roda até primeira pessoa e volta, costas na casa (câmera não entra, corpo some), toque emulado (joystick e giro juntos), `ativar(false)`. Imagens olhadas.
- No celular não há gesto de aproximar (a ficha só pede a roda do mouse).
- Falta o teste no celular de verdade.

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Abrir no celular `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps`, em pé e deitado: anda, olha, não atravessa nada, quantos fps (a caixa deve mostrar P2.5) | fechar a P1.6 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | dizer no chat se quiser mudar |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7) |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
