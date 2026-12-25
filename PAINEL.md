# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P2.3 — Sombra congelada, abertura mais leve e avisos certos
ESFORCO: Médio
BASE: 922567a0414c331d3b5052dcc02ee99539cfba93
ARQUIVOS: src/config.js, index.html, src/main.js, src/comum/formas.js, src/personagens/marcador.js

Etapa atual: **2 — Lucy 3D** ([fila](FILA.md))

## Próximo passo exato
Fazer a P2.3 seguindo [docs/obra/P2.3.md](docs/obra/P2.3.md).

## Última sessão
- **P2.2 — Formas comuns e colisores:** `src/comum/` criado; casa, fonte e plantas devolvem os próprios colisores; colisão com `adicionar`, `remover`, `raio` e `ignorar`. O colisor da Lucy fica em `main.js` até a P2.6.
- Testado: `npm run teste` passou (5 testes de colisão; 116 chamadas, 57 mil triângulos, iguais a antes). Comparação antes/depois em 5 direções, com sorteio e relógio travados: só as gotas da água mudam.
- O colisor da fonte passou de 1,9 para 1,89 m (raio da borda, como na ficha).
- O GitHub Pages está no ar. Falta o teste no celular de verdade.

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Abrir no celular `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps`, em pé e deitado: anda, olha, não atravessa nada, quantos fps | fechar a P1.6 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | mudar antes da P2.5, se quiser |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7) |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
