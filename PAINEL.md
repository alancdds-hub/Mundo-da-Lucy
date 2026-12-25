# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P2.9 — Trocar o boneco pelo modelo sem travar
ESFORCO: Médio
BASE: 46e02f7
ARQUIVOS: src/personagens/corpo.js, muse.js, placa.js, src/config.js, testes/

Etapa atual: **2 — Lucy 3D** ([fila](FILA.md))

## Próximo passo exato
Fazer a P2.9 seguindo [docs/obra/P2.9.md](docs/obra/P2.9.md). O modelo de exemplo não vai para o repositório: baixar de novo para `testes/saida/amostra.vrm` (endereço na [P2.8](docs/obra/P2.8.md)).

## Última sessão
- **P2.8 — Corpo de arquivo .vrm:** novo `src/personagens/corpo-vrm.js` (peça pronta da ficha, sem mudança), biblioteca no import map e `testes/vrm.mjs`. Nada muda ainda na página: quem usa o corpo é a P2.9.
- Testado: `npm run teste` passou (100 desenhos, 62 mil triângulos). `node vrm.mjs` passou: pés em y = 0, mesmas chaves do boneco, página normal não baixa a biblioteca. Imagens olhadas: parado, rosto, acenando, feliz, andando, lado e costas.
- Visto e não consertado: o corpo .vrm não tem a sombra redonda no chão que o boneco tem (ver "Perguntas para o Opus").
- Defeito antigo, do boneco (P2.4): de lado, o cabelo avança sobre a testa como uma viseira.

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Abrir no celular `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps`, em pé e deitado: anda, olha, não atravessa nada, quantos fps (a caixa deve mostrar P2.7) | fechar a P1.6 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | dizer no chat se quiser mudar |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7) |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
