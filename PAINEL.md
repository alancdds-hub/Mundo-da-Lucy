# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.1 — Mensagens e mente de falas fixas
ESFORCO: Médio
BASE: 5b4faaf
ARQUIVOS: src/mentes/mensagens.js, src/mentes/falas.js, testes/mentes.test.js, muses/lucy/falas.json

Etapa atual: **3A — Conversa com falas fixas** (a Etapa 2 espera o teste no celular) ([fila](FILA.md))

## Próximo passo exato
Fazer a P3.1 seguindo [docs/obra/P3.1.md](docs/obra/P3.1.md). Se o Alan relatar problema no teste do celular, corrigir antes de continuar.

## Última sessão
- **P2.11 — Fechar a Etapa 2:** nenhum código mudou (o site continua na versão P2.9). Números de desempenho atualizados em CONTRATOS.md.
- Testado: `npm run teste` (9 testes e três telas), `node vrm.mjs` e `node troca.mjs` passaram; imagens olhadas; `src/` bate com o mapa das peças e não há arquivo sem uso.
- Não testado: celular de verdade, quadros por segundo e o site publicado.
- Para a P2.10: o laço da cintura usa as medidas do boneco e fica grande e à frente no modelo de exemplo; ajustar na ficha com o modelo da Lucy.
- Visto e não consertado: o corpo .vrm não tem a sombra redonda no chão (ver "Perguntas para o Opus").
- Defeito antigo, do boneco (P2.4): de lado, o cabelo avança sobre a testa como uma viseira.

## Teste no celular (fecha P1.6 e Etapa 2)
Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra **P2.9** (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Fazer o teste no celular (lista acima) | fechar a P1.6 e a P2.11 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | dizer no chat se quiser mudar |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7) |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
